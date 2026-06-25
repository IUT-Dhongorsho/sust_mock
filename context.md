# Context: QueueStorm Warmup – Mock Preliminary Task

## 1. Project Overview & Rules
[cite_start]This service is a lightweight automated triage backend for a digital financial platform's customer support tickets[cite: 5, 10]. [cite_start]It ingests raw customer text and classifies it into distinct categories to optimize human agent queues[cite: 10].

### Hard Guardrails:
* [cite_start]**Safety Rule:** The `agent_summary` field **MUST NEVER** prompt or ask the customer to share their PIN, OTP, password, or full card details[cite: 45]. [cite_start]Violation results in automatic failure[cite: 46].
* [cite_start]**Review Flag:** The `human_review_required` boolean flag must be set to `true` if the severity is `critical` or the case type is `phishing_or_social_engineering`[cite: 15, 38].
* [cite_start]**Resource Limits:** No GPU usage allowed[cite: 48]. [cite_start]Execution must rely on CPU-friendly processing or external API inference[cite: 48].
* **Secrets:** Do not hardcode any credentials. [cite_start]Use environment variables exclusively[cite: 48].

---

## 2. API Contract

### Endpoints
| Method | Path | Target SLA | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | [cite_start]Under 10 seconds [cite: 48] | [cite_start]Basic service health probe [cite: 19] |
| `POST` | `/sort-ticket` | [cite_start]Under 30 seconds [cite: 48] | [cite_start]Ingest, parse, and categorize a CRM ticket [cite: 19] |

### Request Schema (`POST /sort-ticket`)
```json
{
  "ticket_id": "T-001",
  "channel": "app", 
  "locale": "en", 
  "message": "I sent 5000 taka to a wrong number this morning, please help me get it back" 
}

```

* 
`ticket_id` (String, Required): Must be echoed exactly in the response payload.


* 
`channel` (String, Optional): Allowed enums: `app`, `sms`, `call_center`, `merchant_portal`.


* 
`locale` (String, Optional): Allowed enums: `bn`, `en`, `mixed`.


* 
`message` (String, Required): The text description submitted by the user.



### Response Schema

```json
{
  "ticket_id": "T-001",
  "case_type": "wrong_transfer",
  "severity": "high",
  "department": "dispute_resolution",
  "agent_summary": "Customer reports sending 5000 BDT to a wrong number and requests recovery.",
  "human_review_required": true,
  "confidence": 0.85
}

```

* 
`case_type` (Enum): `wrong_transfer`, `payment_failed`, `refund_request`, `phishing_or_social_engineering`, `other`.


* 
`severity` (Enum): `low`, `medium`, `high`, `critical`.


* 
`department` (Enum): `customer_support`, `dispute_resolution`, `payments_ops`, `fraud_risk`.


* 
`agent_summary` (String): One or two neutral sentences summarizing the core issue.


* 
`human_review_required` (Boolean): Flagged `true` if severity is `critical` OR case is `phishing_or_social_engineering`.


* 
`confidence` (Number): Floating value between `0.0` and `1.0`.



---

## 3. System Architecture & Tech Stack

### Main Stack

* **Runtime:** Bun (`bun.lock`)
* **Framework:** Express.js with TypeScript (`tsconfig.json`)

### Folder Structure Reference

The codebase strictly adheres to a controller-service separation pattern:

```text
.
├── bun.lock
├── package.json
├── README.md
├── server.ts
├── src
│   ├── config/       # Environment & server configurations
│   ├── controllers/  # Formulates express req/res mapping
│   ├── routers/      # Express routing engine definitions
│   ├── services/     # Triage/classification engine processing core
│   ├── tests/        # Validation check scripts 
│   └── utils/        # Validation definitions, constants, and custom helpers
└── tsconfig.json

```

### Business Logic Mappings

When performing inference/matching, reference these rules for department tagging:

* 
`wrong_transfer` $\rightarrow$ `dispute_resolution` 


* 
`payment_failed` $\rightarrow$ `payments_ops` 


* 
`phishing_or_social_engineering` $\rightarrow$ `fraud_risk` 


* 
`refund_request` $\rightarrow$ `customer_support` (low severity) or `dispute_resolution` (contested) 


* 
`other` $\rightarrow$ `customer_support` 

