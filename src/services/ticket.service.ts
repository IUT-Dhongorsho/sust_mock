import type { TicketRequest, TicketResponse, CaseType, Severity, Department } from '../utils/types';

export const triageTicket = (ticket: TicketRequest): TicketResponse => {
  const { ticket_id, message } = ticket;
  const lowerMsg = message.toLowerCase();

  let caseType: CaseType = 'other';
  let severity: Severity = 'low';
  let confidence = 0.5;

  if (lowerMsg.includes('wrong number') || lowerMsg.includes('wrong transfer') || lowerMsg.includes('sent by mistake') || lowerMsg.includes('wrong')) {
    caseType = 'wrong_transfer';
    severity = 'high';
    confidence = 0.85;
  } else if (lowerMsg.includes('failed') || lowerMsg.includes('error') || lowerMsg.includes('not going through')) {
    caseType = 'payment_failed';
    severity = 'medium';
    confidence = 0.80;
  } else if (lowerMsg.includes('refund') || lowerMsg.includes('money back')) {
    caseType = 'refund_request';
    severity = lowerMsg.includes('urgent') ? 'medium' : 'low';
    confidence = 0.75;
  } else if (lowerMsg.includes('scam') || lowerMsg.includes('fake') || lowerMsg.includes('fraud') || lowerMsg.includes('phishing')) {
    caseType = 'phishing_or_social_engineering';
    severity = 'critical';
    confidence = 0.90;
  }

  let department: Department = 'customer_support';
  if (caseType === 'wrong_transfer') {
    department = 'dispute_resolution';
  } else if (caseType === 'payment_failed') {
    department = 'payments_ops';
  } else if (caseType === 'phishing_or_social_engineering') {
    department = 'fraud_risk';
  } else if (caseType === 'refund_request') {
    if (severity === 'high' || severity === 'critical') {
      department = 'dispute_resolution';
    } else {
      department = 'customer_support';
    }
  }

  // Human review flag
  const human_review_required = severity === 'critical' || caseType === 'phishing_or_social_engineering';

  // Agent summary: neutrally summarized, ensuring no prompt for secrets
  let agent_summary = `Customer reported an issue related to ${caseType.replace(/_/g, ' ')}.`;
  if (caseType === 'wrong_transfer') {
    agent_summary = "Customer reports transferring money to the wrong destination and requests assistance.";
  } else if (caseType === 'payment_failed') {
    agent_summary = "Customer is experiencing issues with a failed payment transaction.";
  } else if (caseType === 'phishing_or_social_engineering') {
    agent_summary = "Customer reported potential fraudulent activity or a phishing attempt. Review immediately.";
  } else if (caseType === 'refund_request') {
    agent_summary = "Customer is requesting a refund for a recent transaction.";
  }

  return {
    ticket_id,
    case_type: caseType,
    severity,
    department,
    agent_summary,
    human_review_required,
    confidence
  };
};
