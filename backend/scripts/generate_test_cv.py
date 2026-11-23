"""Genera un CV de prueba para testear la reescritura de bullet points."""
from fpdf import FPDF
from pathlib import Path

OUTPUT = Path(__file__).parent.parent / "test-assets" / "cv-junior-dev-test.pdf"
OUTPUT.parent.mkdir(exist_ok=True)

PRIMARY = (30, 90, 160)
GRAY    = (100, 100, 100)
LIGHT   = (245, 247, 250)
BLACK   = (30, 30, 30)

pdf = FPDF()
pdf.set_margins(20, 20, 20)
pdf.add_page()
pdf.set_auto_page_break(auto=True, margin=18)

# --- nombre ---
pdf.set_font("Helvetica", "B", 22)
pdf.set_text_color(*PRIMARY)
pdf.cell(0, 10, "Laura Gomez Martinez", ln=True)

pdf.set_font("Helvetica", "", 11)
pdf.set_text_color(*GRAY)
pdf.cell(0, 6, "Desarrolladora Junior  -  Barcelona", ln=True)

pdf.set_font("Helvetica", "", 9.5)
pdf.cell(0, 5, "lgomez@gmail.com  -  +34 612 345 678  -  linkedin.com/in/lauragomez", ln=True)
pdf.ln(4)


def section(title):
    pdf.set_fill_color(*LIGHT)
    pdf.set_font("Helvetica", "B", 10.5)
    pdf.set_text_color(*PRIMARY)
    pdf.cell(0, 7, "  " + title.upper(), ln=True, fill=True)
    pdf.ln(2)


def bullet(text, indent=6):
    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(*BLACK)
    page_width = pdf.w - pdf.l_margin - pdf.r_margin
    pdf.set_x(pdf.l_margin + indent)
    pdf.multi_cell(page_width - indent, 5.5, "-  " + text)


def job(title, company, period):
    pdf.set_font("Helvetica", "B", 10.5)
    pdf.set_text_color(*BLACK)
    pdf.cell(0, 6, title, ln=True)
    pdf.set_font("Helvetica", "", 9.5)
    pdf.set_text_color(*GRAY)
    pdf.cell(0, 5, company + "  -  " + period, ln=True)
    pdf.ln(1)


# --- experiencia ---
section("Experiencia profesional")

job("Desarrolladora Frontend - Practicas", "Agencia Web Kreativa, Barcelona", "Mar 2024 - Sep 2024")
bullet("Estuve trabajando en la web de la empresa")
bullet("Hice cambios en el codigo de React")
bullet("Colabore con el equipo de diseno")
bullet("Arregle bugs que me iban reportando")
pdf.ln(3)

job("Auxiliar Administrativo (part-time)", "Libreria El Rincon, Barcelona", "Sep 2022 - Feb 2024")
bullet("Me encargaba de atender a los clientes")
bullet("Gestion de las redes sociales del negocio")
bullet("Fui responsable del inventario")
pdf.ln(4)

# --- formacion ---
section("Formacion academica")

pdf.set_font("Helvetica", "B", 10.5)
pdf.set_text_color(*BLACK)
pdf.cell(0, 6, "CF Grado Superior - Desarrollo de Aplicaciones Web (DAW)", ln=True)
pdf.set_font("Helvetica", "", 9.5)
pdf.set_text_color(*GRAY)
pdf.cell(0, 5, "Institut Escola del Treball, Barcelona  -  2022 - 2024", ln=True)
pdf.ln(3)

pdf.set_font("Helvetica", "B", 10.5)
pdf.set_text_color(*BLACK)
pdf.cell(0, 6, "Curso de React y TypeScript (80h)", ln=True)
pdf.set_font("Helvetica", "", 9.5)
pdf.set_text_color(*GRAY)
pdf.cell(0, 5, "Udemy  -  2023", ln=True)
pdf.ln(3)

pdf.set_font("Helvetica", "B", 10.5)
pdf.set_text_color(*BLACK)
pdf.cell(0, 6, "Introduccion a bases de datos SQL (40h)", ln=True)
pdf.set_font("Helvetica", "", 9.5)
pdf.set_text_color(*GRAY)
pdf.cell(0, 5, "Coursera  -  2023", ln=True)
pdf.ln(4)

# --- competencias TIC ---
section("Competencias TIC")
bullet("HTML5, CSS3, JavaScript (ES6+)")
bullet("React, TypeScript - nivel medio")
bullet("Git y GitHub - nivel basico")
bullet("SQL - nivel basico")
bullet("Figma - nivel usuario")
pdf.ln(4)

# --- idiomas ---
section("Idiomas")
bullet("Castellano: nativo")
bullet("Catalan: nivel alto, lo entiendo bien y me defiendo hablando")
bullet("Ingles: tengo el nivel B1 y lo uso para leer documentacion tecnica")
pdf.ln(4)

# --- otros ---
section("Otros datos")
bullet("Disponibilidad inmediata")
bullet("Me gustan mucho los videojuegos y la fotografia")
bullet("Tengo carnet de conducir tipo B")

pdf.output(str(OUTPUT))
print("PDF generado en:", OUTPUT)
