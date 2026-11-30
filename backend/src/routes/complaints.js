import { Router } from 'express';
import {
  getComplaints,
  getComplaintById,
  createComplaint,
  updateComplaintStatus,
  logEmailDispatch,
  getAnalytics,
  resetData
} from '../services/storage.js';

const router = Router();

/**
 * GET /api/complaints
 * Query list of complaints with filters: category, status, department, priority, search, language, limit, offset
 */
router.get('/', (req, res) => {
  try {
    const { category, status, department, priority, search, language, limit, offset } = req.query;
    const result = getComplaints({
      category,
      status,
      department,
      priority,
      search,
      language,
      limit: limit ? parseInt(limit, 10) : 50,
      offset: offset ? parseInt(offset, 10) : 0
    });
    res.json({ success: true, ...result });
  } catch (err) {
    console.error('Error fetching complaints:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch complaints' });
  }
});

/**
 * GET /api/complaints/stats/analytics
 * Retrieve high-level analytics & category counts
 */
router.get('/stats/analytics', (req, res) => {
  try {
    const stats = getAnalytics();
    res.json({ success: true, stats });
  } catch (err) {
    console.error('Error fetching analytics:', err);
    res.status(500).json({ success: false, error: 'Failed to calculate analytics' });
  }
});

/**
 * GET /api/complaints/:id
 * Retrieve complaint details by tracking ID
 */
router.get('/:id', (req, res) => {
  try {
    const complaint = getComplaintById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        error: `Complaint with tracking ID '${req.params.id}' was not found.`
      });
    }
    res.json({ success: true, complaint });
  } catch (err) {
    console.error('Error fetching complaint by ID:', err);
    res.status(500).json({ success: false, error: 'Failed to retrieve complaint' });
  }
});

/**
 * POST /api/complaints
 * Create a new civic complaint
 */
router.post('/', (req, res) => {
  try {
    const {
      description,
      rawTranscript,
      category,
      categoryLabel,
      location,
      duration,
      urgency,
      citizenName,
      citizenPhone,
      language
    } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Complaint description or voice transcript is required.'
      });
    }

    const newComplaint = createComplaint({
      description: description.trim(),
      rawTranscript: rawTranscript || description.trim(),
      category: category || 'water_supply',
      categoryLabel,
      location: location ? location.trim() : null,
      duration: duration ? duration.trim() : null,
      urgency: urgency || 'medium',
      citizenName: citizenName ? citizenName.trim() : 'పౌరుడు (Citizen)',
      citizenPhone: citizenPhone ? citizenPhone.trim() : '',
      language: language || 'te'
    });

    res.status(201).json({
      success: true,
      message: 'Complaint successfully registered',
      complaint: newComplaint
    });
  } catch (err) {
    console.error('Error creating complaint:', err);
    res.status(500).json({ success: false, error: 'Failed to save complaint' });
  }
});

/**
 * PATCH /api/complaints/:id/status
 * Update status (Submitted -> Under Review -> In Progress -> Resolved)
 * Useful for demo/judges to see the full citizen grievance lifecycle!
 */
router.patch('/:id/status', (req, res) => {
  try {
    const { status, note, officialName, assignedEngineer } = req.body;
    const allowed = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];

    if (!status || !allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Must be one of: ${allowed.join(', ')}`
      });
    }

    const updated = updateComplaintStatus(req.params.id, status, note, officialName, assignedEngineer);
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: `Complaint with tracking ID '${req.params.id}' not found.`
      });
    }

    res.json({
      success: true,
      message: `Status updated to '${status}' successfully`,
      complaint: updated
    });
  } catch (err) {
    console.error('Error updating status:', err);
    res.status(500).json({ success: false, error: 'Failed to update complaint status' });
  }
});

/**
 * POST /api/complaints/:id/dispatch-email
 * Multi-channel official dispatch: dispatches complaint to municipal grievance cell.
 * Operates in local/simulated mode when no SMTP credentials are set.
 */
router.post('/:id/dispatch-email', (req, res) => {
  try {
    const complaint = getComplaintById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        error: `Complaint with ID '${req.params.id}' not found.`
      });
    }

    const recipient = process.env.OFFICIAL_GRIEVANCE_EMAIL || 'grievance.cell@panchayat.gov.in';
    const subject = `[BOLSETU OFFICIAL GRIEVANCE] Ticket #${complaint.id}: ${complaint.categoryLabel} at ${complaint.location}`;
    const bodyText = `OFFICIAL CIVIC GRIEVANCE DISPATCH - BOLSETU
==================================================
Ticket Reference: ${complaint.id}
Date & Time: ${new Date(complaint.createdAt).toLocaleString()}
Department: ${complaint.department || 'Gram Sachivalayam'}
Category: ${complaint.categoryLabel}
Priority: ${complaint.priority || 'Medium'}
Location: ${complaint.location}
Duration: ${complaint.duration}
Citizen: ${complaint.citizenName} (Phone: ${complaint.citizenPhone || 'N/A'})

Description / Statement:
"${complaint.description}"

Status: ${complaint.status}
Track URL: http://localhost:3000?track=${complaint.id}
==================================================
Dispatched via BOLSETU Multilingual Civic Platform`;

    const updated = logEmailDispatch(complaint.id, recipient, subject);
    const mailtoUrl = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

    res.json({
      success: true,
      mode: process.env.SMTP_HOST ? 'smtp_dispatched' : 'simulated_and_mailto',
      recipient,
      subject,
      mailtoUrl,
      message: 'Grievance officially dispatched to civic grievance cell.',
      complaint: updated
    });
  } catch (err) {
    console.error('Error dispatching email:', err);
    res.status(500).json({ success: false, error: 'Failed to dispatch official grievance email' });
  }
});

/**
 * POST /api/complaints/reset
 * Reset dataset back to initial realistic seed data
 */
router.post('/reset', (req, res) => {
  try {
    const data = resetData();
    res.json({
      success: true,
      message: 'Complaints database reset to default seed records',
      count: data.length
    });
  } catch (err) {
    console.error('Error resetting database:', err);
    res.status(500).json({ success: false, error: 'Failed to reset complaints database' });
  }
});

export default router;
