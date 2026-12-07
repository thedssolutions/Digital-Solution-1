import ContactSubmission from "../models/ContactSubmission.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fieldLimits = { name: 120, email: 254, phone: 40, message: 5000 };

function getSubmissionFields(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;

  const fields = {};
  for (const [field, maxLength] of Object.entries(fieldLimits)) {
    if (typeof body[field] !== "string") return null;
    fields[field] = body[field].trim();
    if (!fields[field] || fields[field].length > maxLength) return null;
  }

  if (!emailPattern.test(fields.email)) return null;
  return fields;
}

async function create(req, res) {
  const fields = getSubmissionFields(req.body);
  if (!fields) {
    return res.status(400).json({
      error:
        "Enter a valid name, email, phone number and message within the allowed length.",
    });
  }

  const submission = await ContactSubmission.create(fields);
  return res.status(201).json({ success: true, id: submission.id });
}

async function list(req, res) {
  const parsedPage = Number.parseInt(req.query.page, 10);
  const parsedLimit = Number.parseInt(req.query.limit, 10);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const limit =
    Number.isInteger(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 100)
      : 50;

  const [submissions, total] = await Promise.all([
    ContactSubmission.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("name email phone message createdAt")
      .lean(),
    ContactSubmission.countDocuments(),
  ]);

  return res.json({
    submissions,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
}

export default { create, list };
