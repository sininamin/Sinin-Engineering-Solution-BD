from django.test import TestCase
from apps.documents.models import GovernmentDocument


class DocumentAccessTests(TestCase):
    def setUp(self):
        self.doc = GovernmentDocument.objects.create(
            doc_type="trade_license",
            title="Trade License",
            is_public=True,
            allow_public_view=False,
            allow_public_download=False,
        )

    def test_private_document_defaults_are_locked(self):
        self.assertFalse(self.doc.allow_public_view)
        self.assertFalse(self.doc.allow_public_download)

    def test_blocked_view_returns_403(self):
        response = self.client.get(f"/documents/{self.doc.pk}/public/")
        self.assertEqual(response.status_code, 403)
