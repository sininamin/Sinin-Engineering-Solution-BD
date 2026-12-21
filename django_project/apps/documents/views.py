from django.http import FileResponse, Http404, HttpResponseForbidden
from django.shortcuts import get_object_or_404
from .models import GovernmentDocument


def serve_public_redacted_pdf(request, pk):
    """Serve redacted PDF only if public visibility and view/download flags allow it."""
    doc = get_object_or_404(GovernmentDocument, pk=pk, is_public=True)
    as_attachment = request.GET.get("download") == "1"

    if as_attachment and not doc.allow_public_download:
        return HttpResponseForbidden("Public download is disabled for this document.")
    if not as_attachment and not doc.allow_public_view:
        return HttpResponseForbidden("Public viewing is disabled for this document.")
    if not doc.redacted_pdf:
        raise Http404("No redacted public copy uploaded yet.")

    return FileResponse(
        doc.redacted_pdf.open("rb"),
        content_type="application/pdf",
        as_attachment=as_attachment,
        filename=f"{doc.doc_type}-redacted.pdf",
    )
