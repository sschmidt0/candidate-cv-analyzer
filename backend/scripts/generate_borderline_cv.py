"""
Generates a borderline test CV: a mid-level Python developer who partly matches the default job
offer in scripts/measure_variance.py (Python yes, but Flask/MySQL instead of FastAPI/PostgreSQL,
~2.5 years instead of 3+, Docker yes, AWS no, English B1 instead of B2).

Unlike the junior CV, no calibration cap clearly applies, so the model has to make a real judgment.

Usage (from the backend/ folder):
    uv run --with fpdf2 python scripts/generate_borderline_cv.py
"""
from fpdf import FPDF

from generate_test_cvs import (
    FONT, OUTPUT_DIR, XPos, YPos, edu_entry, job_entry, line, name_header, new_pdf, section_title, skills_line,
)


def main() -> None:
    pdf: FPDF = new_pdf()
    name_header(pdf, "Marta Vidal Ruiz", "Desarrolladora Backend Python",
                "marta.vidal@email.com  ·  +34 622 111 222  ·  Valencia  ·  linkedin.com/in/martavidal")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Desarrolladora backend con 2 años y medio de experiencia en Python, enfocada en APIs y automatización "
        "de procesos internos. Busco dar el salto a un equipo de producto con mayor responsabilidad técnica.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "Logística Levante S.L. (Valencia)", "Desarrolladora Backend", "Mar 2024 - Actualidad", [
        "Desarrollo y mantengo APIs REST en Flask para la gestión de pedidos y rutas de reparto.",
        "Migré el despliegue de 3 servicios a contenedores Docker, simplificando el entorno de desarrollo del equipo.",
        "Escribo tests con pytest para los endpoints principales (cobertura aproximada del 60%).",
        "Trabajo con MySQL: diseño de tablas y optimización de consultas lentas.",
    ])
    job_entry(pdf, "Agencia Digital Mediterráneo (Valencia)", "Desarrolladora Python Junior", "Sep 2023 - Feb 2024", [
        "Automaticé informes semanales con scripts de Python y pandas.",
        "Participé en el desarrollo de un panel interno con Django.",
    ])

    section_title(pdf, "Formación")
    edu_entry(pdf, "Grado en Ingeniería Informática", "Universitat Politècnica de València", "2019 - 2023")
    edu_entry(pdf, "Curso de FastAPI y APIs modernas", "Udemy", "2025")

    section_title(pdf, "Habilidades técnicas")
    skills_line(pdf, "Lenguajes", "Python, SQL, JavaScript (básico)")
    skills_line(pdf, "Frameworks", "Flask, Django, pandas")
    skills_line(pdf, "Bases de datos", "MySQL, SQLite")
    skills_line(pdf, "Herramientas", "Docker, Git, GitHub Actions (básico), pytest")
    skills_line(pdf, "Soft skills", "Trabajo en equipo, comunicación, aprendizaje autónomo")

    section_title(pdf, "Idiomas")
    line(pdf, "Español:", "Nativo")
    line(pdf, "Inglés:", "B1")
    line(pdf, "Valenciano:", "Nativo")

    out = OUTPUT_DIR / "cv-borderline-mid-python.pdf"
    pdf.output(str(out))
    print("PDF generado en:", out)


if __name__ == "__main__":
    main()
