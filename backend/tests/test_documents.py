import pytest
from app.documents.processor import get_sample_bill, query_document


def test_sample_bill_exists():
    bill = get_sample_bill()
    assert bill.id == "sample-electricity-bill"
    assert bill.structured_data["amount_payable"] == 850
    assert bill.structured_data["units_consumed"] == 245


def test_query_amount():
    bill = get_sample_bill()
    answer = query_document(bill, "kitna bill hai")
    assert "850" in answer


def test_query_units():
    bill = get_sample_bill()
    answer = query_document(bill, "kitni units use hui hain")
    assert "245" in answer


def test_query_due_date():
    bill = get_sample_bill()
    answer = query_document(bill, "due date kya hai")
    assert "25 November" in answer


def test_query_late_fee_missing():
    bill = get_sample_bill()
    answer = query_document(bill, "late fee hai kya")
    assert "nahi" in answer.lower() or "late fee" in answer.lower()


def test_query_summary():
    bill = get_sample_bill()
    answer = query_document(bill, "summary")
    assert "850" in answer
    assert "245" in answer


def test_query_consumer_name():
    bill = get_sample_bill()
    answer = query_document(bill, "consumer naam")
    assert "Ramesh" in answer
