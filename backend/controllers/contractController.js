const pool = require('../config/db');
const { sendSuccess, sendError } = require('../utils/helpers');

// Parent requests a contract
exports.requestContract = async (req, res) => {
  const { invoice_id, installments } = req.body;
  if (!invoice_id || !installments || installments.length === 0) {
    return sendError(res, 'invoice_id and installments are required', 400);
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Verify invoice belongs to this parent's student (if parent) or just fetch invoice
    // Wait, the parent role uses `req.user`. A parent might only have access to their own students.
    // For simplicity, we assume req.user is a parent or school admin.
    
    let sql = 'SELECT i.*, s.school_id, s.guardian_email FROM invoices i JOIN students s ON i.student_id = s.id WHERE i.id = ?';
    const params = [invoice_id];
    
    const [[invoice]] = await conn.query(sql, params);

    if (!invoice) return sendError(res, 'Invoice not found', 404);

    if (req.user.role === 'parent' && invoice.guardian_email !== req.user.email) {
        return sendError(res, 'Unauthorized access to invoice', 403);
    } else if (req.user.role !== 'parent' && invoice.school_id !== req.user.school_id) {
        return sendError(res, 'Unauthorized access to invoice', 403);
    }

    const schoolId = invoice.school_id;
    
    // Total amount requested
    const total_amount_requested = installments.reduce((sum, inst) => sum + Number(inst.amount), 0);
    
    // Allow partial installment plan? Usually it should equal the balance
    const [[paidRow]] = await conn.query('SELECT COALESCE(SUM(amount), 0) as paid FROM payments WHERE invoice_id = ? AND status = "approved"', [invoice.id]);
    const balance = Number(invoice.total_amount) - Number(paidRow.paid);
    
    if (total_amount_requested > balance) {
        return sendError(res, 'Installment total exceeds remaining balance', 400);
    }

    // Check if there is already a pending or active contract
    const [[existing]] = await conn.query('SELECT * FROM installment_contracts WHERE invoice_id = ? AND status IN ("pending", "active")', [invoice.id]);
    if (existing) {
        return sendError(res, 'An active or pending contract already exists for this invoice', 400);
    }

    // Create contract
    const [contractResult] = await conn.query(
      `INSERT INTO installment_contracts 
       (invoice_id, student_id, term_id, total_amount, status, created_by_parent, school_id)
       VALUES (?, ?, ?, ?, 'pending', ?, ?)`,
      [invoice.id, invoice.student_id, invoice.term_id, total_amount_requested, req.user.id, schoolId]
    );

    const contract_id = contractResult.insertId;

    // Insert installments
    for (const inst of installments) {
      await conn.query(
        `INSERT INTO installment_details (contract_id, amount_due, due_date, status) VALUES (?, ?, ?, 'pending')`,
        [contract_id, inst.amount, inst.due_date]
      );
    }

    await conn.commit();
    sendSuccess(res, { contract_id }, 'Installment plan requested successfully', 201);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    sendError(res, 'Failed to request installment plan');
  } finally {
    conn.release();
  }
};

// School approves a contract
exports.approveContract = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query(
      `UPDATE installment_contracts SET status = 'active', approved_by_school_at = NOW() WHERE id = ? AND school_id = ? AND status = 'pending'`,
      [id, req.user.school_id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 'Contract not found or not in pending state', 404);
    }

    sendSuccess(res, null, 'Contract approved');
  } catch (err) {
    console.error(err);
    sendError(res, 'Failed to approve contract');
  }
};

// School rejects a contract
exports.rejectContract = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query(
      `UPDATE installment_contracts SET status = 'rejected' WHERE id = ? AND school_id = ? AND status = 'pending'`,
      [id, req.user.school_id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 'Contract not found or not in pending state', 404);
    }

    sendSuccess(res, null, 'Contract rejected');
  } catch (err) {
    console.error(err);
    sendError(res, 'Failed to reject contract');
  }
};

// List contracts
exports.listContracts = async (req, res) => {
  try {
    let sql = `
      SELECT c.*, i.invoice_no, s.full_name as student_name, s.admission_no 
      FROM installment_contracts c
      JOIN invoices i ON c.invoice_id = i.id
      JOIN students s ON c.student_id = s.id
    `;
    const params = [];

    if (req.user.role === 'parent') {
        sql += ` WHERE s.guardian_email = ?`;
        params.push(req.user.email);
    } else {
        sql += ` WHERE c.school_id = ?`;
        params.push(req.user.school_id);
    }

    sql += ' ORDER BY c.created_at DESC';

    const [contracts] = await pool.query(sql, params);

    // Fetch details for each contract
    for (const contract of contracts) {
      const [details] = await pool.query('SELECT * FROM installment_details WHERE contract_id = ? ORDER BY due_date ASC', [contract.id]);
      contract.installments = details;
    }

    sendSuccess(res, contracts);
  } catch (err) {
    console.error(err);
    sendError(res, 'Failed to list contracts');
  }
};
