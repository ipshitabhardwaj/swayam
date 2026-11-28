import logging
from pathlib import Path

from ..models.schemas import DocumentInfo

logger = logging.getLogger(__name__)

SAMPLE_ELECTRICITY_BILL = {
    "consumer_name": "Ramesh Kumar",
    "consumer_number": "PSPCL-2024-78456",
    "billing_period": "October 2026",
    "amount_payable": 850,
    "currency": "INR",
    "due_date": "25 November 2026",
    "previous_balance": 0,
    "units_consumed": 245,
    "rate_per_unit": 3.47,
    "fixed_charges": 100,
    "late_fee": None,
    "meter_number": "MR-45678",
    "connection_type": "Domestic",
    "address": "42, Model Town, Jalandhar, Punjab",
}


def get_sample_bill() -> DocumentInfo:
    text_lines = [
        "PSPCL ELECTRICITY BILL",
        f"Consumer: {SAMPLE_ELECTRICITY_BILL['consumer_name']}",
        f"Consumer No: {SAMPLE_ELECTRICITY_BILL['consumer_number']}",
        f"Billing Period: {SAMPLE_ELECTRICITY_BILL['billing_period']}",
        f"Units Consumed: {SAMPLE_ELECTRICITY_BILL['units_consumed']}",
        f"Rate: ₹{SAMPLE_ELECTRICITY_BILL['rate_per_unit']}/unit",
        f"Fixed Charges: ₹{SAMPLE_ELECTRICITY_BILL['fixed_charges']}",
        f"Amount Payable: ₹{SAMPLE_ELECTRICITY_BILL['amount_payable']}",
        f"Due Date: {SAMPLE_ELECTRICITY_BILL['due_date']}",
        f"Previous Balance: ₹{SAMPLE_ELECTRICITY_BILL['previous_balance']}",
        f"Address: {SAMPLE_ELECTRICITY_BILL['address']}",
    ]
    return DocumentInfo(
        id="sample-electricity-bill",
        filename="electricity_bill_oct2026.pdf",
        doc_type="electricity_bill",
        extracted_text="\n".join(text_lines),
        structured_data=SAMPLE_ELECTRICITY_BILL,
    )


def query_document(doc: DocumentInfo, query: str) -> str:
    q = query.lower()
    data = doc.structured_data

    if not data:
        return "Is document mein koi structured data nahi mila."

    if "kitna" in q or "amount" in q or "paisa" in q or "rupay" in q or "bill" in q:
        return f"Aapka bill {data.get('amount_payable', 'N/A')} rupaye ka hai."

    if "unit" in q or "bijli" in q or "consumption" in q:
        return f"Aapne {data.get('units_consumed', 'N/A')} units bijli use ki hai."

    if "date" in q or "tareekh" in q or "due" in q or "last" in q or "aakhri" in q:
        return f"Payment ki aakhri tareekh {data.get('due_date', 'N/A')} hai."

    if "late" in q or "penalty" in q or "fine" in q or "jurmana" in q:
        fee = data.get("late_fee")
        if fee is None:
            return "Is document mein late fee ki jaankari nahi mili."
        return f"Late fee {fee} rupaye hai."

    if "naam" in q or "name" in q or "consumer" in q:
        return f"Consumer ka naam {data.get('consumer_name', 'N/A')} hai, number {data.get('consumer_number', 'N/A')}."

    if "address" in q or "pata" in q:
        return f"Address: {data.get('address', 'N/A')}"

    if "summary" in q or "samjhao" in q or "explain" in q:
        return (
            f"Aapka electricity bill {data.get('amount_payable', 'N/A')} rupaye ka hai. "
            f"Payment ki aakhri tareekh {data.get('due_date', 'N/A')} hai. "
            f"Aapne {data.get('units_consumed', 'N/A')} units bijli use ki hai."
        )

    return f"Is document mein yeh jaankari hai: {doc.extracted_text[:200]}"


async def extract_pdf_text(file_path: str) -> str:
    try:
        from PyPDF2 import PdfReader
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text.strip()
    except Exception as e:
        logger.error("PDF extraction failed: %s", e)
        return ""
