import os
import fitz

PDF = "manuals/cl5_ru_om_e0.pdf"
OUT = "assets/manual/cl5"
# Render whole PDF pages rather than extracting global image-xrefs. Each file
# is therefore guaranteed to show the actual page named in its filename.
PAGES = list(range(11, 55))  # All operational pages: controls, setup, quick guide, routing, grouping, USB, troubleshooting
os.makedirs(OUT, exist_ok=True)
doc = fitz.open(PDF)
for page_number in PAGES:
    page = doc[page_number - 1]
    pix = page.get_pixmap(matrix=fitz.Matrix(1.7, 1.7), alpha=False)
    pix.save(f"{OUT}/page-{page_number}.png")
