"""
Script para generar 8 CVs de ejemplo en PDF y un archivo de ofertas de trabajo.
Uso: python backend/scripts/generate_test_cvs.py
Los archivos se generan en backend/test-assets/
"""

from pathlib import Path
from fpdf import FPDF
from fpdf.enums import XPos, YPos

OUTPUT_DIR = Path(__file__).parent.parent / "test-assets"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# ─── Helpers ────────────────────────────────────────────────────────────────

FONT = "Helvetica"


def new_pdf() -> FPDF:
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()
    pdf.set_margins(20, 20, 20)
    return pdf


def section_title(pdf: FPDF, title: str):
    pdf.set_font(FONT, "B", 11)
    pdf.set_fill_color(230, 230, 230)
    pdf.cell(0, 7, title.upper(), new_x=XPos.LMARGIN, new_y=YPos.NEXT, fill=True)
    pdf.ln(1)


def name_header(pdf: FPDF, name: str, role: str, contact: str):
    pdf.set_font(FONT, "B", 18)
    pdf.cell(0, 10, name, new_x=XPos.LMARGIN, new_y=YPos.NEXT, align="C")
    pdf.set_font(FONT, "I", 11)
    pdf.cell(0, 6, role, new_x=XPos.LMARGIN, new_y=YPos.NEXT, align="C")
    pdf.set_font(FONT, "", 9)
    pdf.cell(0, 5, contact, new_x=XPos.LMARGIN, new_y=YPos.NEXT, align="C")
    pdf.ln(4)


def bullet(pdf: FPDF, text: str, indent: int = 6):
    pdf.set_font(FONT, "", 9)
    pdf.set_x(20 + indent)
    pdf.multi_cell(0, 5, f"-  {text}", new_x=XPos.LMARGIN, new_y=YPos.NEXT)


def line(pdf: FPDF, label: str, value: str):
    pdf.set_font(FONT, "B", 9)
    pdf.cell(40, 5, label, new_x=XPos.RIGHT, new_y=YPos.LAST)
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5, value, new_x=XPos.LMARGIN, new_y=YPos.NEXT)


def job_entry(pdf: FPDF, company: str, role: str, dates: str, bullets: list[str]):
    pdf.set_font(FONT, "B", 10)
    pdf.cell(0, 6, role, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_font(FONT, "I", 9)
    pdf.cell(0, 5, f"{company}  |  {dates}", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    for b in bullets:
        bullet(pdf, b)
    pdf.ln(2)


def edu_entry(pdf: FPDF, title: str, school: str, year: str):
    pdf.set_font(FONT, "B", 10)
    pdf.cell(0, 6, title, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_font(FONT, "", 9)
    pdf.cell(0, 5, f"{school}  |  {year}", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(2)


def skills_line(pdf: FPDF, category: str, items: str):
    pdf.set_font(FONT, "B", 9)
    pdf.cell(45, 5, f"{category}:", new_x=XPos.RIGHT, new_y=YPos.LAST)
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5, items, new_x=XPos.LMARGIN, new_y=YPos.NEXT)


# ─── CV 1: Backend Senior ────────────────────────────────────────────────────

def cv_01_backend_senior():
    pdf = new_pdf()
    name_header(pdf, "Alejandro Torres García", "Senior Backend Engineer",
                "alejandro.torres@email.com  ·  +34 612 345 678  ·  Barcelona  ·  linkedin.com/in/alejandrotorres")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Ingeniero de software con 8 años de experiencia en desarrollo backend con Python y Django. "
        "Especializado en arquitecturas de microservicios, APIs REST de alto rendimiento y sistemas distribuidos. "
        "Experiencia liderando equipos de 5-8 personas y gestionando proyectos de alta escabilidad.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "Glovo Tech (Barcelona)", "Senior Backend Engineer", "Ene 2021 - Actualidad", [
        "Diseñé e implementé microservicios en Python/FastAPI que procesan 2M de solicitudes diarias.",
        "Reduje la latencia del servicio de pedidos un 45% mediante optimización de queries PostgreSQL e implementación de Redis.",
        "Lideré la migración de arquitectura monolítica a microservicios para 3 dominios clave del negocio.",
        "Mentorizo a 4 ingenieros junior y conduzco code reviews semanales del equipo de 8 personas.",
    ])
    job_entry(pdf, "Typeform (Remote)", "Backend Engineer", "Mar 2018 - Dic 2020", [
        "Desarrollé el motor de lógica condicional de formularios en Python, aumentando retención de usuarios un 22%.",
        "Implementé pipeline de procesamiento de datos con Celery y RabbitMQ para 500K formularios/día.",
        "Diseñé esquemas de base de datos PostgreSQL optimizados, reduciendo tiempos de consulta un 60%.",
    ])
    job_entry(pdf, "Idealista (Madrid)", "Backend Developer", "Jun 2016 - Feb 2018", [
        "Desarrollé servicios REST en Django REST Framework para la plataforma de anuncios inmobiliarios.",
        "Implementé sistema de caché con Redis que redujo carga del servidor un 35%.",
    ])

    section_title(pdf, "Formación")
    edu_entry(pdf, "Grado en Ingeniería Informática", "Universidad Politécnica de Catalunya (UPC)", "2012 - 2016")
    edu_entry(pdf, "AWS Certified Solutions Architect - Professional", "Amazon Web Services", "2022")
    edu_entry(pdf, "Python Advanced Certification", "Real Python / Udemy", "2020")

    section_title(pdf, "Habilidades técnicas")
    skills_line(pdf, "Lenguajes", "Python (experto), SQL, Bash, Go (intermedio)")
    skills_line(pdf, "Frameworks", "Django, FastAPI, Flask, Django REST Framework")
    skills_line(pdf, "Bases de datos", "PostgreSQL, MySQL, Redis, MongoDB, Elasticsearch")
    skills_line(pdf, "Cloud & DevOps", "AWS (EC2, S3, Lambda, RDS), Docker, Kubernetes, CI/CD (GitHub Actions)")
    skills_line(pdf, "Soft skills", "Liderazgo técnico, mentoring, comunicación, resolución de problemas")

    section_title(pdf, "Idiomas")
    line(pdf, "Español:", "Nativo")
    line(pdf, "Inglés:", "C1 (Cambridge Advanced Certificate, 2019)")
    line(pdf, "Catalán:", "C2 (nativo)")

    pdf.output(str(OUTPUT_DIR / "cv-01-backend-senior.pdf"))
    print("OK cv-01-backend-senior.pdf")


# ─── CV 2: Junior Frontend ───────────────────────────────────────────────────

def cv_02_junior_frontend():
    pdf = new_pdf()
    name_header(pdf, "Lucía Martínez Ruiz", "Junior Frontend Developer",
                "lucia.martinez@email.com  ·  +34 623 456 789  ·  Madrid  ·  github.com/luciamartinez")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Desarrolladora frontend con 1 año de experiencia profesional en React y TypeScript. "
        "Recién graduada en Diseño Web con gran motivación para crecer como desarrolladora. "
        "Apasionada por crear interfaces accesibles y con buena experiencia de usuario.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "Accenture (Madrid)", "Junior Frontend Developer", "Sep 2024 - Actualidad", [
        "Desarrollo componentes React con TypeScript para el portal interno de RRHH de un cliente bancario.",
        "Participé en la migración de componentes de clase a hooks funcionales en una aplicación legacy.",
        "Colaboro con el equipo de diseño para implementar el design system corporativo en Storybook.",
    ])
    job_entry(pdf, "FreelanceWeb (Madrid)", "Desarrolladora Web Freelance", "Ene 2024 - Ago 2024", [
        "Desarrollé 3 landing pages para pequeños negocios locales usando HTML, CSS y JavaScript.",
        "Implementé formularios de contacto con validación y envío por email.",
    ])

    section_title(pdf, "Formación")
    edu_entry(pdf, "Grado Superior DAW (Desarrollo de Aplicaciones Web)", "IES Virgen de la Paloma, Madrid", "2022 - 2024")
    edu_entry(pdf, "Bootcamp Frontend con React", "The Bridge, Madrid", "Sep - Dic 2023")
    edu_entry(pdf, "Certificado de Accesibilidad Web (WCAG 2.1)", "Udemy", "2024")

    section_title(pdf, "Habilidades técnicas")
    skills_line(pdf, "Lenguajes", "JavaScript, TypeScript, HTML5, CSS3")
    skills_line(pdf, "Frameworks/librerías", "React, Next.js (básico), Tailwind CSS, Storybook")
    skills_line(pdf, "Testing", "Jest (básico), React Testing Library (básico)")
    skills_line(pdf, "Herramientas", "Git/GitHub, VS Code, Figma, npm/yarn")
    skills_line(pdf, "Soft skills", "Trabajo en equipo, ganas de aprender, comunicación, atención al detalle")

    section_title(pdf, "Proyectos personales")
    bullet(pdf, "Portfolio personal (React + TypeScript): luciadev.com - proyecto de muestra con 5 aplicaciones.")
    bullet(pdf, "App de gestión de tareas con React y localStorage, publicada en GitHub.")

    section_title(pdf, "Idiomas")
    line(pdf, "Español:", "Nativo")
    line(pdf, "Inglés:", "B2 (First Certificate in English, 2022)")

    pdf.output(str(OUTPUT_DIR / "cv-02-junior-frontend.pdf"))
    print("OK cv-02-junior-frontend.pdf")


# ─── CV 3: Data Scientist ───────────────────────────────────────────────────

def cv_03_data_scientist():
    pdf = new_pdf()
    name_header(pdf, "David Sánchez Vega", "Data Scientist | ML Engineer",
                "david.sanchez@email.com  ·  +34 634 567 890  ·  Valencia  ·  kaggle.com/davidsanchez")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Data Scientist con 4 años de experiencia en machine learning, análisis predictivo y NLP. "
        "Especializado en transformar datos complejos en modelos que generan valor de negocio real. "
        "Experiencia end-to-end: desde EDA y feature engineering hasta despliegue de modelos en producción.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "Banco Santander (Madrid)", "Data Scientist", "Mar 2023 - Actualidad", [
        "Desarrollé modelo de detección de fraude con XGBoost que reduce falsos negativos un 38%.",
        "Construí pipeline MLOps completo con MLflow, Docker y Azure ML para 5 modelos en producción.",
        "Realicé segmentación de clientes con K-Means y clustering jerárquico, mejorando CAC un 18%.",
        "Automaticé reportes de negocio con Python y Power BI, ahorrando 15h/semana al equipo de análisis.",
    ])
    job_entry(pdf, "Cabify (Madrid)", "Junior Data Scientist", "Ene 2021 - Feb 2023", [
        "Construí modelo de predicción de demanda con Prophet y LSTM, mejorando disponibilidad de conductores un 25%.",
        "Desarrollé sistema de recomendación de rutas con filtrado colaborativo.",
        "Realicé A/B testing de nuevas features con análisis estadístico (tests de hipótesis, intervalos de confianza).",
    ])

    section_title(pdf, "Formación")
    edu_entry(pdf, "Máster en Data Science & Big Data", "Universidad Carlos III de Madrid", "2019 - 2021")
    edu_entry(pdf, "Grado en Matemáticas", "Universitat de València", "2015 - 2019")
    edu_entry(pdf, "TensorFlow Developer Certificate", "Google", "2022")
    edu_entry(pdf, "Azure Data Scientist Associate (DP-100)", "Microsoft", "2023")

    section_title(pdf, "Habilidades técnicas")
    skills_line(pdf, "Lenguajes", "Python (avanzado), R (intermedio), SQL (avanzado)")
    skills_line(pdf, "ML/DL", "Scikit-learn, XGBoost, LightGBM, TensorFlow, Keras, PyTorch, Hugging Face")
    skills_line(pdf, "Data Engineering", "Pandas, NumPy, PySpark, Airflow, dbt")
    skills_line(pdf, "Visualización", "Matplotlib, Seaborn, Plotly, Power BI, Tableau")
    skills_line(pdf, "Cloud & MLOps", "Azure ML, MLflow, Docker, Git, DVC")
    skills_line(pdf, "Soft skills", "Pensamiento analítico, comunicación de insights, orientación a negocio")

    section_title(pdf, "Idiomas")
    line(pdf, "Español:", "Nativo")
    line(pdf, "Inglés:", "C1 (IELTS 7.5, 2021)")

    pdf.output(str(OUTPUT_DIR / "cv-03-data-scientist.pdf"))
    print("OK cv-03-data-scientist.pdf")


# ─── CV 4: DevOps Engineer ──────────────────────────────────────────────────

def cv_04_devops_engineer():
    pdf = new_pdf()
    name_header(pdf, "Carlos Fernández López", "DevOps / Cloud Engineer",
                "carlos.fernandez@email.com  ·  +34 645 678 901  ·  Bilbao  ·  linkedin.com/in/carlosfernandez")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "DevOps Engineer con 5 años de experiencia en automatización de infraestructura, CI/CD y cloud. "
        "Especializado en AWS y Kubernetes con enfoque en alta disponibilidad, seguridad y reducción de costes. "
        "Certificado AWS y CKA, con experiencia en entornos de alta criticidad financiera y e-commerce.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "BBVA Next Technologies (Bilbao)", "DevOps Engineer", "Jun 2022 - Actualidad", [
        "Rediseñé la infraestructura de Kubernetes en AWS EKS reduciendo costes de cloud un 32% (EUR180K/año).",
        "Implementé pipeline CI/CD completo con GitHub Actions y ArgoCD para 25 microservicios.",
        "Establecí estrategia de seguridad con HashiCorp Vault, reduciendo incidentes de seguridad un 70%.",
        "Automaticé el provisionamiento de infraestructura con Terraform e Ansible para entornos dev/staging/prod.",
    ])
    job_entry(pdf, "Zara / Inditex (Arteixo)", "Cloud Engineer", "Sep 2019 - May 2022", [
        "Migré 40+ aplicaciones de on-premise a AWS, consiguiendo 99.99% de uptime.",
        "Configuré monitorización con Prometheus, Grafana y alerting con PagerDuty.",
        "Implementé backup automatizado y disaster recovery, reduciendo RTO de 4h a 15 min.",
    ])

    section_title(pdf, "Formación")
    edu_entry(pdf, "Grado en Ingeniería de Telecomunicaciones", "Universidad de Deusto", "2014 - 2019")
    edu_entry(pdf, "AWS Certified DevOps Engineer - Professional", "Amazon Web Services", "2023")
    edu_entry(pdf, "Certified Kubernetes Administrator (CKA)", "CNCF", "2022")
    edu_entry(pdf, "HashiCorp Certified: Terraform Associate", "HashiCorp", "2023")

    section_title(pdf, "Habilidades técnicas")
    skills_line(pdf, "Cloud", "AWS (EKS, EC2, RDS, S3, Lambda, CloudFront, IAM), Azure (básico)")
    skills_line(pdf, "Contenedores", "Docker, Kubernetes, Helm, ArgoCD")
    skills_line(pdf, "IaC & Config", "Terraform, Ansible, CloudFormation")
    skills_line(pdf, "CI/CD", "GitHub Actions, Jenkins, GitLab CI, ArgoCD")
    skills_line(pdf, "Monitorización", "Prometheus, Grafana, ELK Stack, Datadog")
    skills_line(pdf, "Lenguajes", "Bash (avanzado), Python (intermedio), Go (básico)")

    section_title(pdf, "Idiomas")
    line(pdf, "Español:", "Nativo")
    line(pdf, "Inglés:", "C1 (TOEIC 900, 2020)")
    line(pdf, "Euskera:", "B1")

    pdf.output(str(OUTPUT_DIR / "cv-04-devops-engineer.pdf"))
    print("OK cv-04-devops-engineer.pdf")


# ─── CV 5: Product Manager ──────────────────────────────────────────────────

def cv_05_product_manager():
    pdf = new_pdf()
    name_header(pdf, "Elena Rodríguez Mora", "Senior Product Manager",
                "elena.rodriguez@email.com  ·  +34 656 789 012  ·  Madrid  ·  linkedin.com/in/elenarodriguez")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Product Manager con 6 años de experiencia en productos digitales B2C y B2B. "
        "Especializada en metodologías ágiles, product discovery y métricas de producto. "
        "Track record de lanzar features que mejoran retención y NPS, liderando squads de 8-15 personas.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "Wallapop (Barcelona)", "Senior Product Manager", "Ene 2022 - Actualidad", [
        "Rediseñé el flujo de publicación de anuncios, aumentando conversión de borradores un 34%.",
        "Lancé la feature de 'ofertas y contraofertas' adoptada por 1.2M usuarios en 3 meses.",
        "Lideré squad de 12 personas (devs, design, data) con OKRs trimestrales alineados a negocio.",
        "Incrementé el NPS del producto de 38 a 52 en 18 meses mediante mejoras iterativas basadas en datos.",
    ])
    job_entry(pdf, "Idealista (Madrid)", "Product Manager", "Mar 2019 - Dic 2021", [
        "Gestioné el roadmap del producto de alertas inmobiliarias para 4M de usuarios activos.",
        "Reduje el churn mensual un 18% mediante onboarding personalizado basado en segmentación.",
        "Coordiné con equipos de datos para definir métricas de éxito y dashboards de seguimiento.",
    ])
    job_entry(pdf, "Telefónica Digital (Madrid)", "Product Analyst", "Jun 2017 - Feb 2019", [
        "Analicé el comportamiento de usuarios en apps móviles para identificar fricciones y oportunidades.",
        "Realicé user research (entrevistas, encuestas) con más de 200 usuarios por trimestre.",
    ])

    section_title(pdf, "Formación")
    edu_entry(pdf, "MBA, especialidad Digital & Innovation", "IE Business School, Madrid", "2016 - 2017")
    edu_entry(pdf, "Grado en Administración y Dirección de Empresas", "Universidad Autónoma de Madrid", "2012 - 2016")
    edu_entry(pdf, "Product Management Certification", "Product School", "2019")

    section_title(pdf, "Habilidades")
    skills_line(pdf, "Metodologías", "Scrum, Kanban, OKRs, Shape Up, Design Thinking, Jobs-to-be-Done")
    skills_line(pdf, "Product tools", "Jira, Confluence, Figma, Miro, Notion, ProductBoard")
    skills_line(pdf, "Analytics", "Mixpanel, Amplitude, Google Analytics, SQL (intermedio), Looker")
    skills_line(pdf, "Soft skills", "Liderazgo sin autoridad, comunicación ejecutiva, orientación a datos, negociación")

    section_title(pdf, "Idiomas")
    line(pdf, "Español:", "Nativo")
    line(pdf, "Inglés:", "C2 (fluido - 2 años viviendo en Londres)")
    line(pdf, "Francés:", "B1")

    pdf.output(str(OUTPUT_DIR / "cv-05-product-manager.pdf"))
    print("OK cv-05-product-manager.pdf")


# ─── CV 6: UX/UI Designer ───────────────────────────────────────────────────

def cv_06_ux_designer():
    pdf = new_pdf()
    name_header(pdf, "Sara Gómez Parra", "UX/UI Designer",
                "sara.gomez@email.com  ·  +34 667 890 123  ·  Sevilla  ·  behance.net/saragomez")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Diseñadora UX/UI con 3 años de experiencia en productos digitales. "
        "Especializada en research centrado en el usuario, prototipado de alta fidelidad y sistemas de diseño. "
        "Experiencia trabajando en squads ágiles con producto e ingeniería para lanzar features con impacto medible.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "n26 (Berlin / Remote)", "UX/UI Designer", "Feb 2023 - Actualidad", [
        "Rediseñé el flujo de onboarding mobile reduciendo el abandono un 28% (test A/B, n=50K usuarios).",
        "Creé y mantengo el design system con 120+ componentes en Figma, adoptado por 3 squads.",
        "Realicé 15 sesiones de user testing por trimestre con usuarios de 5 mercados europeos.",
        "Diseñé la feature de 'Espacios' para grupos de ahorro, con 400K activaciones en 2 meses.",
    ])
    job_entry(pdf, "Singular.net (Sevilla)", "UX Designer", "Jul 2021 - Ene 2023", [
        "Realicé investigación UX (entrevistas, card sorting, heurísticas) para plataforma SaaS B2B.",
        "Entregué prototipos de alta fidelidad en Figma para 8 nuevas features.",
        "Conduje pruebas de usabilidad con 5-8 usuarios por iteración y documenté hallazgos.",
    ])

    section_title(pdf, "Formación")
    edu_entry(pdf, "Máster en Diseño de Experiencia de Usuario (UX)", "Elisava, Barcelona", "2020 - 2021")
    edu_entry(pdf, "Grado en Diseño Gráfico", "Universidad de Sevilla", "2016 - 2020")
    edu_entry(pdf, "Google UX Design Certificate", "Google / Coursera", "2021")

    section_title(pdf, "Habilidades")
    skills_line(pdf, "Diseño", "Figma (avanzado), Sketch, Adobe XD, Illustrator, Photoshop")
    skills_line(pdf, "Research", "Entrevistas de usuario, usability testing, card sorting, encuestas, heatmaps")
    skills_line(pdf, "Prototipado", "Flows de alta y baja fidelidad, microinteracciones, Lottie")
    skills_line(pdf, "Colaboración", "Zeplin, Abstract, Storybook (consumidor), Jira, Confluence")
    skills_line(pdf, "Accesibilidad", "WCAG 2.1 AA, lectores de pantalla, contraste de color")

    section_title(pdf, "Idiomas")
    line(pdf, "Español:", "Nativo")
    line(pdf, "Inglés:", "C1 (IELTS 7.0, 2020) - entorno laboral 100% en inglés")
    line(pdf, "Alemán:", "A2")

    pdf.output(str(OUTPUT_DIR / "cv-06-ux-designer.pdf"))
    print("OK cv-06-ux-designer.pdf")


# ─── CV 7: Marketing Digital ────────────────────────────────────────────────

def cv_07_marketing_digital():
    pdf = new_pdf()
    name_header(pdf, "Pablo Jiménez Castro", "Digital Marketing Manager",
                "pablo.jimenez@email.com  ·  +34 678 901 234  ·  Barcelona  ·  linkedin.com/in/pablojimenez")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Marketing Manager digital con 5 años de experiencia en growth, performance y contenido. "
        "Especializado en estrategias de adquisición de usuarios (SEM, Social Ads, SEO) y CRM. "
        "Histórico de escalar presupuestos de EUR50K a EUR500K manteniendo ROAS positivo.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "Fever (Madrid)", "Digital Marketing Manager", "Feb 2022 - Actualidad", [
        "Gestioné presupuesto de EUR450K/mes en Google Ads, Meta Ads y TikTok Ads con ROAS de 3.8x.",
        "Incrementé el tráfico orgánico un 180% en 12 meses mediante estrategia SEO y content marketing.",
        "Lancé estrategia de email marketing con Braze, aumentando aperturas al 32% (benchmark sector: 21%).",
        "Lideré equipo de 3 especialistas (SEM, Social, SEO) y agencia creativa externa.",
    ])
    job_entry(pdf, "Glovo (Barcelona)", "Performance Marketing Specialist", "Sep 2019 - Ene 2022", [
        "Gestioné campañas de Google Ads UAC y App Install para 8 mercados europeos (EUR120K/mes).",
        "Reducé CPA de adquisición de usuarios un 35% mediante optimización de audiencias y creativos.",
        "Implementé tracking server-side con GTM reduciendo pérdida de datos de conversión un 40%.",
    ])

    section_title(pdf, "Formación")
    edu_entry(pdf, "Grado en Marketing y Comunicación Empresarial", "Universitat Pompeu Fabra, Barcelona", "2014 - 2018")
    edu_entry(pdf, "Google Analytics 4 Certification", "Google", "2023")
    edu_entry(pdf, "Meta Blueprint Professional", "Meta", "2022")
    edu_entry(pdf, "HubSpot Content Marketing Certification", "HubSpot Academy", "2021")

    section_title(pdf, "Habilidades")
    skills_line(pdf, "Paid Media", "Google Ads (Search, Display, UAC), Meta Ads, TikTok Ads, LinkedIn Ads")
    skills_line(pdf, "SEO", "Semrush, Ahrefs, Screaming Frog, Google Search Console, link building")
    skills_line(pdf, "Analytics", "Google Analytics 4, Looker Studio, Mixpanel, Tableau (básico)")
    skills_line(pdf, "CRM & Email", "Braze, HubSpot, Klaviyo, Mailchimp, segmentación y automatizaciones")
    skills_line(pdf, "Soft skills", "Orientación a datos, gestión de presupuestos, liderazgo de equipos")

    section_title(pdf, "Idiomas")
    line(pdf, "Español:", "Nativo")
    line(pdf, "Inglés:", "C1 - entornos internacionales")
    line(pdf, "Catalán:", "B2")

    pdf.output(str(OUTPUT_DIR / "cv-07-marketing-digital.pdf"))
    print("OK cv-07-marketing-digital.pdf")


# ─── CV 8: Analista Financiero ──────────────────────────────────────────────

def cv_08_analista_financiero():
    pdf = new_pdf()
    name_header(pdf, "Ana Belén Torres Molina", "Analista Financiero Senior",
                "anabelen.torres@email.com  ·  +34 689 012 345  ·  Madrid  ·  linkedin.com/in/anabelentorres")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Analista financiero con 7 años de experiencia en controlling, planificación financiera y análisis de inversiones. "
        "Especializada en modelización financiera, reporting ejecutivo y M&A due diligence. "
        "Experiencia en entornos de Big Four y multinacional del sector energético.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "Iberdrola (Madrid)", "Analista Financiero Senior", "Ene 2021 - Actualidad", [
        "Lideré proceso de FP&A para division de renovables con EUR2.4B de presupuesto anual.",
        "Construí modelos financieros de valoración DCF para 6 proyectos de M&A (eólico y solar).",
        "Automaticé el proceso de cierre mensual con Excel VBA y Power Query, reduciendo 3 días a 4 horas.",
        "Presenté resultados financieros trimestrales a comité de dirección y consejo de administración.",
    ])
    job_entry(pdf, "Deloitte Financial Advisory (Madrid)", "Senior Financial Analyst", "Jun 2018 - Dic 2020", [
        "Participé en 12 proyectos de due diligence financiera en operaciones M&A de EUR50M a EUR500M.",
        "Elaboré informes de valoración por múltiplos (EV/EBITDA, P/E) y DCF para clientes PE.",
        "Coordiné la integración post-adquisición de 2 compañías del sector salud.",
    ])
    job_entry(pdf, "Deloitte Financial Advisory (Madrid)", "Financial Analyst", "Sep 2016 - May 2018", [
        "Realicé análisis de estados financieros y modelos de proyección para clientes industriales.",
        "Apoyé procesos de auditoría financiera bajo NIIF/IFRS y PGCE.",
    ])

    section_title(pdf, "Formación")
    edu_entry(pdf, "Grado en Administración y Dirección de Empresas + Derecho (E3)", "Universidad Complutense de Madrid", "2011 - 2016")
    edu_entry(pdf, "CFA Level II (en proceso CFA Level III)", "CFA Institute", "2022")
    edu_entry(pdf, "Master en Corporate Finance", "IEB, Madrid", "2016 - 2017")

    section_title(pdf, "Habilidades")
    skills_line(pdf, "Modelización", "Excel avanzado (VBA, Power Query, tablas dinámicas), DCF, LBO, M&A")
    skills_line(pdf, "Reporting", "Power BI, SAP BW, Cognos, Hyperion Planning")
    skills_line(pdf, "Contabilidad", "NIIF/IFRS, PCGE, consolidación contable, cierre mensual")
    skills_line(pdf, "Soft skills", "Pensamiento analítico, comunicación ejecutiva, trabajo bajo presión, atención al detalle")

    section_title(pdf, "Idiomas")
    line(pdf, "Español:", "Nativo")
    line(pdf, "Inglés:", "C2 (TOEFL 110 - toda la documentación de M&A en inglés)")
    line(pdf, "Francés:", "B2 (DELF B2, 2015)")

    pdf.output(str(OUTPUT_DIR / "cv-08-analista-financiero.pdf"))
    print("OK cv-08-analista-financiero.pdf")


# ─── Job Offers ──────────────────────────────────────────────────────────────

OFFERS = """
================================================================================
OFERTA 1 - Senior Backend Engineer (Python)
Empresa: Glovo Tech - Barcelona (híbrido)
================================================================================
Buscamos un Senior Backend Engineer con sólida experiencia en Python para unirse
a nuestro equipo de Core Platform.

RESPONSABILIDADES:
- Diseñar e implementar microservicios en Python/FastAPI o Django.
- Optimizar el rendimiento de sistemas que procesan millones de requests diarios.
- Liderar decisiones técnicas y mentorizar a ingenieros junior.
- Participar en revisiones de arquitectura y code reviews.
- Colaborar con equipos de producto y datos.

REQUISITOS IMPRESCINDIBLES:
- 5+ años de experiencia en desarrollo backend con Python.
- Dominio de FastAPI o Django REST Framework.
- Experiencia con bases de datos relacionales (PostgreSQL) y caching (Redis).
- Conocimiento sólido de Docker y Kubernetes.
- Experiencia con AWS (EC2, S3, RDS, Lambda).
- Historial probado diseñando sistemas de alta escabilidad.
- Inglés C1, entorno de trabajo internacional.

VALORABLE:
- Experiencia con sistemas de mensajería (Kafka, RabbitMQ).
- Conocimiento de Go.
- Certificaciones AWS.

OFRECEMOS:
- Salario: EUR65.000 - EUR85.000 brutos/año según experiencia.
- 2 días oficina (Barcelona), resto remoto.
- Stock options, seguro médico, ticket restaurante.
- Presupuesto formación EUR2.000/año.


================================================================================
OFERTA 2 - Frontend Developer Mid-Level (React)
Empresa: Typeform - Barcelona (100% remoto España)
================================================================================
Buscamos un Frontend Developer con experiencia en React para crear experiencias
de usuario excepcionales en nuestra plataforma de formularios.

RESPONSABILIDADES:
- Desarrollar componentes React reutilizables y bien testados.
- Colaborar con diseño para implementar interfaces fieles al design system.
- Optimizar rendimiento de la aplicación (Core Web Vitals).
- Escribir tests unitarios y de integración (Jest, Testing Library).

REQUISITOS:
- 2-4 años de experiencia como Frontend Developer.
- Dominio de React (hooks, context, custom hooks).
- TypeScript: nivel intermedio-avanzado.
- Experiencia con testing (Jest + React Testing Library).
- Conocimiento de CSS moderno (CSS Modules, Styled Components o Tailwind).
- Familiaridad con GraphQL.
- Git, CI/CD básico.

VALORABLE:
- Experiencia con Next.js.
- Conocimiento de accesibilidad web (WCAG 2.1).
- Experiencia con Storybook.

OFRECEMOS:
- Salario: EUR40.000 - EUR55.000 brutos/año.
- 100% remoto (España).
- MacBook Pro, pantalla externa y periféricos.
- Seguro médico Sanitas.


================================================================================
OFERTA 3 - Machine Learning Engineer
Empresa: Banco Santander (Tech Hub) - Madrid
================================================================================
Buscamos un ML Engineer para nuestro equipo de AI/ML que trabaja en modelos
de riesgo, detección de fraude y personalización de la experiencia bancaria.

RESPONSABILIDADES:
- Desarrollar y mantener pipelines MLOps end-to-end.
- Entrenar, evaluar y desplegar modelos de ML en producción (Azure ML).
- Asegurar la calidad y reproducibilidad de los experimentos con MLflow.
- Colaborar con Data Scientists para llevar modelos de exploración a producción.

REQUISITOS:
- 3+ años de experiencia en Machine Learning.
- Python avanzado: scikit-learn, XGBoost, LightGBM, TensorFlow o PyTorch.
- Experiencia con MLOps: MLflow, DVC, o similares.
- SQL avanzado y experiencia con grandes volúmenes de datos.
- Docker y despliegue en cloud (Azure o AWS).
- Experiencia con procesamiento de datos (Pandas, PySpark).

VALORABLE:
- Certificación Azure Data Scientist Associate o AWS ML Specialty.
- Experiencia en NLP y modelos de lenguaje (Hugging Face).
- Conocimiento de streaming de datos (Kafka, Spark Streaming).

OFRECEMOS:
- Salario: EUR55.000 - EUR75.000 brutos/año.
- Madrid (2 días presencial, resto remoto).
- Plan de pensiones, seguro de vida, acceso a formación Coursera/Udemy.


================================================================================
OFERTA 4 - DevOps / SRE Engineer
Empresa: BBVA Next Technologies - Bilbao / Madrid (híbrido)
================================================================================
Buscamos un DevOps/SRE Engineer para reforzar la fiabilidad, seguridad y
automatización de nuestra infraestructura cloud.

RESPONSABILIDADES:
- Gestionar y optimizar clústeres Kubernetes en AWS EKS.
- Diseñar e implementar pipelines CI/CD con GitHub Actions y ArgoCD.
- Automatizar infraestructura con Terraform.
- Definir e impl SLOs/SLAs y gestionar alertas con Prometheus y Grafana.
- Participar en guardias de on-call y postmortems.

REQUISITOS:
- 4+ años en DevOps / SRE / Platform Engineering.
- Kubernetes (CKA o experiencia equivalente).
- Terraform (aprovisionamiento de infraestructura como código).
- AWS: EKS, EC2, RDS, S3, IAM, VPC, CloudFront.
- CI/CD: GitHub Actions, Jenkins o GitLab CI.
- Scripting: Bash y Python.
- Cultura SRE: SLOs, error budgets, postmortems sin culpa.

VALORABLE:
- Certificación AWS DevOps Engineer Professional o CKA.
- Experiencia con Vault (HashiCorp) para gestión de secretos.
- Conocimiento de service mesh (Istio).

OFRECEMOS:
- Salario: EUR55.000 - EUR70.000 brutos/año.
- Teletrabajo: 3 días/semana.
- Seguro médico, ticket transporte, formación certificaciones.


================================================================================
OFERTA 5 - Senior Product Manager (Consumer)
Empresa: Wallapop - Barcelona (híbrido)
================================================================================
Buscamos un Senior PM para liderar el área de Confianza & Seguridad del
marketplace, con impacto directo en millones de usuarios.

RESPONSABILIDADES:
- Definir la visión y el roadmap del área de Trust & Safety.
- Liderar un squad de 10 personas (engineers, design, data).
- Ejecutar discovery continuo: entrevistas, análisis de datos, benchmarking.
- Gestionar stakeholders internos y comunicar prioridades con claridad.
- Definir métricas de éxito y seguir OKRs trimestrales.

REQUISITOS:
- 5+ años de experiencia como Product Manager en producto digital.
- Experiencia en marketplaces o plataformas consumer.
- Mentalidad data-driven: cómodo con SQL básico, Amplitude o Mixpanel.
- Experiencia liderando squads ágiles (Scrum/Kanban).
- Excelentes habilidades de comunicación y negociación.
- Inglés fluido (C1 mínimo).

VALORABLE:
- Experiencia en Trust & Safety, pagos o anti-fraude.
- MBA o formación en product management certificada.

OFRECEMOS:
- Salario: EUR70.000 - EUR90.000 brutos/año.
- Stock options.
- Oficina Barcelona (2 días), resto flexible.
- Seguro médico, ticket restaurante, Gympass.


================================================================================
OFERTA 6 - UX Designer (Senior)
Empresa: n26 - Berlín / Remoto Europa
================================================================================
Buscamos un Senior UX Designer para el squad de Savings & Investments, redefinir
la experiencia de productos de ahorro e inversión para una audiencia de 8M usuarios.

RESPONSABILIDADES:
- Liderar el discovery y la definición de experiencias de usuario end-to-end.
- Facilitar talleres de design thinking con producto e ingeniería.
- Diseñar flujos, wireframes y prototipos de alta fidelidad en Figma.
- Realizar tests de usuario y traducir insights en mejoras de producto.
- Contribuir al design system del banco (componentes, patrones, guidelines).

REQUISITOS:
- 4+ años de experiencia en UX Design (productos digitales, idealmente fintech).
- Dominio de Figma: componentes, auto-layout, prototipos interactivos.
- Experiencia en investigación de usuarios cualitativa y cuantitativa.
- Portafolio con casos de estudio que muestren proceso completo UX.
- Inglés fluido (entorno 100% en inglés).
- Conocimiento de accesibilidad (WCAG 2.1).

VALORABLE:
- Experiencia en fintech o banca digital.
- Conocimiento de motion design o microinteracciones.

OFRECEMOS:
- Salario: EUR60.000 - EUR75.000 brutos/año.
- 100% remoto (Europa).
- Presupuesto formación EUR1.500/año, conferencias.


================================================================================
OFERTA 7 - Head of Performance Marketing
Empresa: Fever - Madrid (híbrido)
================================================================================
Buscamos un Head of Performance Marketing para escalar nuestros canales de
adquisición pagados a nivel global.

RESPONSABILIDADES:
- Definir y ejecutar estrategia de paid media (Search, Social, Programmatic).
- Gestionar presupuesto de EUR1M+/mes en múltiples mercados.
- Liderar equipo de 5 especialistas de performance marketing.
- Optimizar CAC y LTV mediante segmentación avanzada y personalización.
- Implementar y mantener stack de tracking y atribución.

REQUISITOS:
- 6+ años de experiencia en performance marketing digital.
- Amplia experiencia con Google Ads (Search, UAC, DV360) y Meta Ads.
- Dominio de Google Analytics 4 y herramientas de atribución (AppsFlyer, Adjust).
- Experiencia gestionando presupuestos de EUR500K+/mes.
- Capacidad de liderazgo y gestión de equipo.
- Orientación total a datos y KPIs (CPA, ROAS, LTV, CAC).
- Inglés C1.

VALORABLE:
- Experiencia en apps móviles y tracking de eventos in-app.
- Conocimiento de TikTok Ads y CTV (Connected TV).
- SQL básico para extracción de datos.

OFRECEMOS:
- Salario: EUR65.000 - EUR80.000 brutos/año + variable.
- Madrid (3 días oficina).
- Seguro médico, stock options, entradas Fever gratuitas.


================================================================================
OFERTA 8 - Controller Financiero / CFO Adjunto
Empresa: Grupo Empresarial Energía Renovable - Madrid
================================================================================
Buscamos un Controller Financiero con visión estratégica para apoyar al CFO
en la gestión financiera del grupo (EUR800M de ingresos anuales).

RESPONSABILIDADES:
- Liderar el proceso de FP&A del grupo: presupuesto, forecast y cierre mensual.
- Supervisar la consolidación de estados financieros (NIIF/IFRS).
- Construir y mantener modelos financieros para valoración de activos y M&A.
- Presentar resultados al comité de dirección con análisis de desviaciones.
- Gestionar relación con auditores externos y entidades financieras.

REQUISITOS:
- 6+ años de experiencia en controlling o finanzas corporativas.
- Dominio de Excel avanzado (VBA, Power Query) y modelos DCF/LBO.
- Experiencia en procesos de consolidación bajo NIIF/IFRS.
- Experiencia con ERP (SAP preferiblemente) y herramientas de BI (Power BI).
- Capacidad de síntesis y presentación de información financiera compleja.
- Inglés C1 (documentación e interlocución con fondos internacionales).

VALORABLE:
- CFA o ACCA en proceso o finalizado.
- Experiencia en M&A (due diligence, integración).
- Master en Corporate Finance o MBA.

OFRECEMOS:
- Salario: EUR70.000 - EUR90.000 brutos/año + bonus.
- Madrid (presencial 4 días/semana).
- Seguro médico, plan de pensiones empresa, coche de empresa.

================================================================================
"""


def generate_offers():
    path = OUTPUT_DIR / "ofertas-trabajo.txt"
    path.write_text(OFFERS.strip() + "\n", encoding="utf-8")
    print("OK ofertas-trabajo.txt")


# ─── CV 9: Abogado Senior ─────────────────────────────────────────────────────

def cv_09_abogado_senior():
    pdf = new_pdf()
    name_header(pdf, "Miguel Angel Ruiz Herrera", "Abogado Senior - Derecho Mercantil",
                "miguelangel.ruiz@email.com  ·  +34 611 222 333  ·  Madrid  ·  linkedin.com/in/maruizherrera")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Abogado colegiado con 9 años de experiencia en derecho mercantil, M&A y corporate. "
        "Especializado en fusiones y adquisiciones, due diligence legal y contratos internacionales. "
        "Experencia en grandes despachos y departamento juridico de multinacional del sector energetico. "
        "Perfil bilingue espanol-ingles con solida exposicion a operaciones transfronterizas.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "Garrigues (Madrid)", "Abogado Senior - Departamento Mercantil", "Mar 2021 - Actualidad", [
        "Asesore en 18 operaciones de M&A (buy-side y sell-side) por valor total superior a EUR 2.000M.",
        "Lidere el equipo legal en la venta de filial industrial a fondo de private equity nordico (EUR 340M).",
        "Redacte y negocie contratos de compraventa de acciones (SPA), shareholders agreements y pactos de socios.",
        "Coordine equipos legales multijurisdiccionales (Espana, Portugal, Alemania) en operaciones transfronterizas.",
        "Supervise a 3 abogados junior y 2 practicantes dentro del departamento.",
    ])
    job_entry(pdf, "Iberdrola (Bilbao)", "Abogado In-House - Legal & Compliance", "Jun 2018 - Feb 2021", [
        "Gestione el portfolio legal de proyectos de energia renovable (eolica y solar): 12 proyectos activos.",
        "Redacte contratos EPC, O&M y PPAs para proyectos de hasta EUR 180M.",
        "Implemente el programa de compliance corporativo adaptado a la Ley Organica 1/2015.",
        "Coordine con asesores externos en 6 jurisdicciones distintas (UE y Latinoamerica).",
    ])
    job_entry(pdf, "Cuatrecasas (Barcelona)", "Abogado Junior - Corporativo", "Sep 2015 - May 2018", [
        "Apoye en procesos de due diligence legal en operaciones de M&A en el sector tecnologico.",
        "Redacte contratos mercantiles, estatutos sociales y actas de organos de gobierno.",
        "Realize investigacion juridica y elaboracion de memos legales para socios del despacho.",
    ])

    section_title(pdf, "Formacion")
    edu_entry(pdf, "Doble Grado en Derecho y ADE", "ICADE - Universidad Pontificia Comillas, Madrid", "2009 - 2015")
    edu_entry(pdf, "Master en Acceso a la Abogacia", "ICADE, Madrid", "2015 - 2016")
    edu_entry(pdf, "LLM in International Business Law", "King's College London", "2017 - 2018")
    edu_entry(pdf, "Colegiado - Ilustre Colegio de Abogados de Madrid (ICAM)", "Num. colegiado: 98.765", "2016")

    section_title(pdf, "Habilidades")
    skills_line(pdf, "Areas juridicas", "Derecho mercantil, M&A, corporate, contratos internacionales, compliance")
    skills_line(pdf, "Herramientas", "Westlaw, vLex, Tirant lo Blanch, Dataroom virtual (Intralinks, Merrill)")
    skills_line(pdf, "Soft skills", "Negociacion, gestion de clientes, liderazgo de equipo, trabajo bajo presion")

    section_title(pdf, "Idiomas")
    line(pdf, "Espanol:", "Nativo")
    line(pdf, "Ingles:", "C2 (CAE + LLM en ingles - uso profesional diario)")
    line(pdf, "Frances:", "B1 (DELF B1)")

    pdf.output(str(OUTPUT_DIR / "cv-09-abogado-senior.pdf"))
    print("OK cv-09-abogado-senior.pdf")


# ─── CV 10: Psicologa Clinica ─────────────────────────────────────────────────

def cv_10_psicologa_clinica():
    pdf = new_pdf()
    name_header(pdf, "Laura Iglesias Vega", "Psicologa Clinica - PIR",
                "laura.iglesias@email.com  ·  +34 622 333 444  ·  Barcelona  ·  linkedin.com/in/lauraiglesias")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Psicologa clinica con numero de colegiada y especializacion PIR en psicologia clinica. "
        "5 anos de experiencia en atencion psicologica individual y grupal a adultos y adolescentes. "
        "Especializada en terapia cognitivo-conductual (TCC), ACT y terapia de trauma (EMDR nivel 1). "
        "Experiencia en salud mental publica (hospital y CSM) y consulta privada.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "Hospital Universitario Vall d'Hebron (Barcelona)", "Psicologa Clinica - Unidad de Salud Mental Adultos", "Feb 2022 - Actualidad", [
        "Evaluo y trato a pacientes adultos con trastornos del estado de animo, ansiedad y trauma (carga: 25 pac./semana).",
        "Aplico protocolos TCC, ACT y EMDR en formato individual y grupal.",
        "Colaboro en equipo interdisciplinar (psiquiatria, trabajo social, enfermeria) en revisiones de casos semanales.",
        "Superviso a 2 residentes PIR de primer ano en practicas clinicas.",
        "Participo en proyecto de investigacion sobre eficacia de la TCC en trastorno de panico (n=80).",
    ])
    job_entry(pdf, "Centre de Salut Mental Gracia (Barcelona)", "Psicologa - Residencia PIR", "Sep 2019 - Ene 2022", [
        "Complete la residencia PIR (Psicologo Interno Residente) en psicologia clinica.",
        "Realize practicas en unidades de adultos, infantojuvenil, psicogeriatria y hospital de dia.",
        "Aprendi y aplique evaluacion diagnostica con instrumentos estandarizados (MMPI-2, SCID, BDI-II).",
        "Participe en sesiones clinicas semanales y seminarios de formacion continuada.",
    ])
    job_entry(pdf, "Gabinete Psicologico Clara Comas (Barcelona)", "Psicologa col·laboradora", "Jun 2018 - Ago 2019", [
        "Atendi en consulta privada a adultos con ansiedad, depresion, duelo y dificultades de pareja.",
        "Aplique terapia de aceptacion y compromiso (ACT) a pacientes con dolor cronico.",
    ])

    section_title(pdf, "Formacion")
    edu_entry(pdf, "Residencia PIR - Especialidad de Psicologia Clinica", "Hospital Vall d'Hebron / ICS, Barcelona", "2019 - 2022")
    edu_entry(pdf, "Master en Psicologia General Sanitaria", "Universitat de Barcelona", "2017 - 2018")
    edu_entry(pdf, "Grado en Psicologia (Premio Extraordinario Fin de Grado)", "Universitat Autonoma de Barcelona", "2013 - 2017")
    edu_entry(pdf, "Formacion en EMDR Nivel 1 - EMDR Spain", "Instituto Espanol de EMDR", "2023")
    edu_entry(pdf, "Colegiada COPC - Col·legi Oficial de Psicols. de Catalunya", "Num. col.: 23.456", "2018")

    section_title(pdf, "Habilidades")
    skills_line(pdf, "Intervenciones", "TCC, ACT, EMDR (nivel 1), terapia de esquemas, mindfulness, intervencion en crisis")
    skills_line(pdf, "Evaluacion", "MMPI-2, SCID-5, BDI-II, STAI, PCL-5, WAIS-IV, Rorschach (formacion basica)")
    skills_line(pdf, "Investigacion", "SPSS, manejo de bases de datos clinicas, elaboracion de informes tecnicos")
    skills_line(pdf, "Soft skills", "Empatia, escucha activa, trabajo en equipo clinico, supervision, comunicacion")

    section_title(pdf, "Publicaciones e investigacion")
    bullet(pdf, "Iglesias L. et al. (2024). Eficacia de la TCC en trastorno de panico: estudio piloto. Revista de Psicologia Clinica con Ninos y Adolescentes.")
    bullet(pdf, "Comunicacion en el XII Congreso de la Sociedad Espanola de Psicologia Clinica (SEPC), 2023.")

    section_title(pdf, "Idiomas")
    line(pdf, "Espanol:", "Nativo")
    line(pdf, "Catalan:", "C2 (uso profesional, entorno 100% bilingue)")
    line(pdf, "Ingles:", "B2 (lectura de literatura cientifica en ingles)")

    pdf.output(str(OUTPUT_DIR / "cv-10-psicologa-clinica.pdf"))
    print("OK cv-10-psicologa-clinica.pdf")


# ─── CV 11: Enfermero Urgencias ───────────────────────────────────────────────

def cv_11_enfermero_urgencias():
    pdf = new_pdf()
    name_header(pdf, "Jorge Martinez Blanco", "Enfermero Especialista - Urgencias y Cuidados Criticos",
                "jorge.martinez.enf@email.com  ·  +34 633 444 555  ·  Sevilla  ·  linkedin.com/in/jorgemartinezenfermero")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Enfermero con 6 anos de experiencia en urgencias hospitalarias y cuidados intensivos. "
        "Solida formacion en soporte vital avanzado, triaje Manchester y cuidados criticos. "
        "Experiencia en hospital de alta complejidad y traslado medicalizado (SAMUR/SVA). "
        "Capacidad de trabajo bajo presion en entornos de alta exigencia y coordinacion multidisciplinar.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "Hospital Universitario Virgen del Rocio (Sevilla)", "Enfermero de Urgencias", "Ene 2021 - Actualidad", [
        "Proporciono atencion de enfermeria en area de urgencias de hospital de nivel III (700 camas).",
        "Aplico triaje Manchester a media de 120 pacientes/turno con clasificacion en <3 minutos.",
        "Participo en el equipo de reanimacion cardiopulmonar avanzada (ACLS) del servicio.",
        "Tutorizo a enfermeros de nueva incorporacion y alumnos en practicas (3-4 por trimestre).",
        "Forme parte del grupo de mejora de calidad que redujo tiempos de atencion urgente un 18%.",
    ])
    job_entry(pdf, "SAMUR - Proteccion Civil (Madrid)", "Enfermero SVA (Soporte Vital Avanzado)", "Sep 2018 - Dic 2020", [
        "Trabaje en ambulancias SVA atendiendo emergencias prehospitalarias en Madrid capital.",
        "Aplique protocolos de soporte vital avanzado, intubacion, acceso vascular y administracion de farmacos.",
        "Participe en activacion de Planes de Emergencia (PE) en incidentes de victimas multiples.",
    ])

    section_title(pdf, "Formacion")
    edu_entry(pdf, "Grado en Enfermeria", "Universidad de Sevilla", "2013 - 2017")
    edu_entry(pdf, "Master en Enfermeria de Urgencias, Emergencias y Cuidados Criticos", "Universidad Pablo de Olavide, Sevilla", "2017 - 2018")
    edu_entry(pdf, "Soporte Vital Avanzado (ACLS) - American Heart Association", "AHA", "2024 (vigente)")
    edu_entry(pdf, "Triaje Manchester Nivel Avanzado - Curso Oficial", "Grupo Espanol de Triaje Manchester", "2021")
    edu_entry(pdf, "Colegiado - Colegio de Enfermeria de Sevilla (COSE)", "Num. colegiado: 12.345", "2017")

    section_title(pdf, "Habilidades")
    skills_line(pdf, "Clinicas", "Triaje Manchester, ACLS/SVA, monitorizacion hemodinamica, cuidados criticos, cateterizacion")
    skills_line(pdf, "Informatica", "SAP (historia clinica electronica), SELENE, gestores de turnicidad (GESCO)")
    skills_line(pdf, "Soft skills", "Trabajo en equipo multidisciplinar, comunicacion con pacientes y familias, liderazgo bajo presion")

    section_title(pdf, "Idiomas")
    line(pdf, "Espanol:", "Nativo")
    line(pdf, "Ingles:", "B1 (lectura de protocolos clinicos internacionales)")

    pdf.output(str(OUTPUT_DIR / "cv-11-enfermero-urgencias.pdf"))
    print("OK cv-11-enfermero-urgencias.pdf")


# ─── CV 12: Docente / Profesor de ESO ─────────────────────────────────────────

def cv_12_docente_eso():
    pdf = new_pdf()
    name_header(pdf, "Carmen Delgado Sanz", "Profesora de Lengua Castellana y Literatura - Secundaria",
                "carmen.delgado.prof@email.com  ·  +34 644 555 666  ·  Zaragoza  ·  linkedin.com/in/carmendelgadoprof")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Docente de Lengua Castellana y Literatura con 10 anos de experiencia en Educacion Secundaria y Bachillerato. "
        "Especialista en innovacion didactica, aprendizaje basado en proyectos (ABP) y evaluacion formativa. "
        "Experiencia en centros publicos y concertados, con alumnado de diversa procedencia y necesidades educativas. "
        "Comprometida con la lectura critica, la escritura creativa y la educacion emocional del alumnado.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "IES Goya (Zaragoza)", "Profesora de Lengua y Literatura - Funcionaria de carrera", "Sep 2019 - Actualidad", [
        "Imparto Lengua Castellana y Literatura en 3 ESO, 4 ESO y 1 Bachillerato (5 grupos, ~150 alumnos).",
        "Disene un proyecto lector interdisciplinar con Historia que elevo un 22% el indice lector del centro.",
        "Coordino el departamento de Lengua (4 profesores) y elaboro la programacion didactica anual.",
        "Imparto optativa de Taller de Escritura Creativa con 28 alumnos voluntarios.",
        "Tutorizo grupos de 3 ESO y coordino con familias, orientacion y equipos directivos.",
    ])
    job_entry(pdf, "Colegio San Valero Concertado (Zaragoza)", "Profesora de Lengua y Literatura", "Sep 2014 - Jun 2019", [
        "Imparte Lengua y Literatura en ESO y preparo el comentario de texto para las PAU de Aragon.",
        "Implemente metodologia ABP en 4 ESO con proyectos de periodismo escolar digital.",
        "Obtuve la habilitacion para impartir Lengua y Literatura en ingles (CLIL).",
    ])

    section_title(pdf, "Formacion")
    edu_entry(pdf, "Grado en Filologia Hispanica", "Universidad de Zaragoza", "2008 - 2012")
    edu_entry(pdf, "Master en Formacion del Profesorado (Esp. Lengua y Literatura)", "Universidad de Zaragoza", "2012 - 2013")
    edu_entry(pdf, "Acceso al Cuerpo de Profesores de Educacion Secundaria - Oposicion aprobada", "Gobierno de Aragon", "2019")
    edu_entry(pdf, "Acreditacion nivel C1 en competencia digital docente (DigCompEdu)", "INTEF - Ministerio de Educacion", "2023")

    section_title(pdf, "Formacion complementaria")
    bullet(pdf, "Curso: Inteligencia Artificial en el aula (30h) - INTEF, 2024.")
    bullet(pdf, "Curso: Evaluacion formativa y competencial (20h) - CIFE Juan de Lanuza, 2022.")
    bullet(pdf, "Curso: Aprendizaje Basado en Proyectos en Secundaria (25h) - Conecta13, 2021.")
    bullet(pdf, "Habilitacion CLIL (Content and Language Integrated Learning) - Gobierno de Aragon, 2018.")

    section_title(pdf, "Habilidades")
    skills_line(pdf, "Didactica", "ABP, flipped classroom, evaluacion competencial, gamificacion, CLIL")
    skills_line(pdf, "Digital", "Google Workspace, Classroom, Canva, Kahoot, Padlet, Genially, Moodle")
    skills_line(pdf, "Soft skills", "Comunicacion, empatia, gestion del aula, trabajo en equipo, creatividad")

    section_title(pdf, "Idiomas")
    line(pdf, "Espanol:", "Nativo")
    line(pdf, "Ingles:", "C1 (Cambridge Advanced Certificate, 2012) - habilitacion CLIL")
    line(pdf, "Frances:", "B2 (DELF B2, 2011)")

    pdf.output(str(OUTPUT_DIR / "cv-12-docente-eso.pdf"))
    print("OK cv-12-docente-eso.pdf")


# ─── CV 13: Arquitecto Tecnico ────────────────────────────────────────────────

def cv_13_arquitecto_tecnico():
    pdf = new_pdf()
    name_header(pdf, "Roberto Moreno Prats", "Arquitecto Tecnico / Project Manager de Obra",
                "roberto.moreno@email.com  ·  +34 655 666 777  ·  Valencia  ·  linkedin.com/in/robertomorenoprats")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Arquitecto tecnico colegiado con 8 anos de experiencia en direccion de ejecucion de obra, "
        "project management y rehabilitacion de edificios. "
        "Especializado en construccion residencial de obra nueva y rehabilitacion energetica. "
        "Experiencia gestionando proyectos de hasta EUR 12M con equipos de 25 personas en obra.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "Grupo Insur (Valencia)", "Project Manager de Construccion", "Ene 2020 - Actualidad", [
        "Gestione la construccion de 3 promociones residenciales (420 viviendas, EUR 38M presupuesto total).",
        "Reduje desviaciones de plazo un 30% implementando metodologia Last Planner System.",
        "Coordine equipos de hasta 25 personas en obra y 6 subcontratas simultaneas.",
        "Supervise la certificacion de calidad ISO 9001 del proceso constructivo del ultimo proyecto.",
        "Gestione relacion con clientes, ayuntamiento y direction facultativa en los 3 proyectos.",
    ])
    job_entry(pdf, "Rehabilita Valencia S.L.", "Arquitecto Tecnico / Director de Ejecucion de Obra", "Sep 2016 - Dic 2019", [
        "Dirigi la ejecucion de obras de rehabilitacion energetica de 12 edificios del parque residencial publico.",
        "Realice control de costes, planning y seguimiento de obras de EUR 0.5M a EUR 3M.",
        "Redacte proyectos de licitacion, pliegos tecnicos y presupuestos con Presto y Arquimedes.",
    ])

    section_title(pdf, "Formacion")
    edu_entry(pdf, "Grado en Arquitectura Tecnica / Edificacion", "Universitat Politecnica de Valencia (UPV)", "2008 - 2013")
    edu_entry(pdf, "Master en Gestion Integrada de Proyectos de Construccion (BIM Manager)", "UPV / Escuela de Negocios y Direccion", "2015 - 2016")
    edu_entry(pdf, "PMP - Project Management Professional", "PMI", "2021 (vigente)")
    edu_entry(pdf, "Colegiado - COAATPV (Colegio de Aparejadores y AT de Valencia)", "Num. colegiado: 5.678", "2013")

    section_title(pdf, "Habilidades")
    skills_line(pdf, "Tecnicas", "Direccion de obra, control de calidad, mediciones, presupuesto, pathologia constructiva")
    skills_line(pdf, "Software", "Autodesk Revit (BIM), AutoCAD, Presto, Arquimedes, MS Project, Navisworks")
    skills_line(pdf, "Gestion", "Last Planner System, Lean Construction, PMP, gestion de subcontratas")
    skills_line(pdf, "Soft skills", "Liderazgo en obra, negociacion con proveedores, comunicacion tecnica, resolucion de conflictos")

    section_title(pdf, "Idiomas")
    line(pdf, "Espanol:", "Nativo")
    line(pdf, "Valenciano:", "C1 (uso profesional habitual)")
    line(pdf, "Ingles:", "B2 (First Certificate in English, 2013)")

    pdf.output(str(OUTPUT_DIR / "cv-13-arquitecto-tecnico.pdf"))
    print("OK cv-13-arquitecto-tecnico.pdf")


# ─── CV 14: Periodista / Content Strategist ───────────────────────────────────

def cv_14_periodista():
    pdf = new_pdf()
    name_header(pdf, "Natalia Fuentes Olmedo", "Periodista | Content & SEO Strategist",
                "natalia.fuentes@email.com  ·  +34 666 777 888  ·  Madrid  ·  nataliafuentes.es")

    section_title(pdf, "Resumen profesional")
    pdf.set_font(FONT, "", 9)
    pdf.multi_cell(0, 5,
        "Periodista y especialista en contenidos digitales con 7 anos de experiencia en medios de comunicacion "
        "y departamentos de marketing de contenidos. "
        "Especializada en SEO editorial, estrategia de contenidos y periodismo de datos. "
        "Historial probado de incrementar trafico organico y engagement en publicaciones digitales de referencia.",
        new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(3)

    section_title(pdf, "Experiencia profesional")
    job_entry(pdf, "El Economista (Madrid)", "Redactora Senior / SEO Content Lead", "Mar 2021 - Actualidad", [
        "Escribo y edito 8-10 articulos/semana sobre economia, mercados y tecnologia para audiencia de 4M usuarios/mes.",
        "Lidere la estrategia SEO editorial que incremento el trafico organico un 67% en 18 meses.",
        "Implemente estructura de datos estructurados (schema.org) y mejore el CTR organico un 23%.",
        "Coordino a 4 redactores freelance y gestiono el calendario editorial del equipo digital.",
    ])
    job_entry(pdf, "Vozpopuli (Madrid)", "Redactora de Economia y Tecnologia", "Ene 2018 - Feb 2021", [
        "Escribi entre 5 y 8 piezas diarias sobre actualidad economica y empresarial.",
        "Desarrolle la seccion de 'Startups y Emprendimiento' de cero hasta 350K visitas mensuales.",
        "Realize periodismo de datos para reportajes de investigacion con Python (basico) y Google Sheets.",
    ])
    job_entry(pdf, "Cinco Dias / El Pais (practica)", "Periodista en practicas - Seccion Empresas", "Jul 2016 - Dic 2016", [
        "Realize 6 meses de practicas en la seccion de empresas cubriendo informacion economica diaria.",
    ])

    section_title(pdf, "Formacion")
    edu_entry(pdf, "Grado en Periodismo", "Universidad Complutense de Madrid", "2012 - 2016")
    edu_entry(pdf, "Especializacion en Periodismo Economico y Financiero", "Instituto de Estudios Bursatiles (IEB), Madrid", "2017")
    edu_entry(pdf, "Certificacion Google Analytics 4 + Google Search Console", "Google", "2023")
    edu_entry(pdf, "Curso avanzado de SEO (Ahrefs Academy + Semrush)", "Online", "2022")

    section_title(pdf, "Habilidades")
    skills_line(pdf, "Contenidos", "SEO editorial, periodismo de datos, reportaje de investigacion, storytelling, copywriting")
    skills_line(pdf, "Herramientas SEO", "Semrush, Ahrefs, Google Search Console, Screaming Frog, Surfer SEO")
    skills_line(pdf, "CMS y digital", "WordPress (avanzado), Drupal, Adobe Premiere (basico), Canva, Google Analytics 4")
    skills_line(pdf, "Soft skills", "Curiosidad intelectual, verificacion de hechos (fact-checking), trabajo bajo deadlines")

    section_title(pdf, "Idiomas")
    line(pdf, "Espanol:", "Nativo")
    line(pdf, "Ingles:", "C1 (IELTS 7.0, 2016) - lectura de fuentes en ingles diariamente")
    line(pdf, "Portugues:", "B2 (convivencia de 1 ano en Lisboa)")

    pdf.output(str(OUTPUT_DIR / "cv-14-periodista.pdf"))
    print("OK cv-14-periodista.pdf")


# ─── Ofertas no-tech ─────────────────────────────────────────────────────────

OFFERS_NONTEC = """

================================================================================
OFERTA 9 -- Abogado/a Senior - Departamento M&A y Corporativo
Empresa: Linklaters -- Madrid
================================================================================
Uno de los principales despachos internacionales busca abogado/a senior para
reforzar su departamento de M&A y Derecho Corporativo en Madrid.

RESPONSABILIDADES:
- Asesorar a clientes en operaciones de compraventa de empresas y activos (M&A).
- Liderar la realizacion de due diligences legales en operaciones de EUR 50M a EUR 1.000M+.
- Redactar y negociar contratos de compraventa de acciones (SPA), SHA y contratos de financiacion.
- Coordinar equipos multijurisdiccionales y asesores locales en operaciones transfronterizas.
- Supervisar y formar a abogados junior del departamento.

REQUISITOS:
- Licenciatura/Grado en Derecho + Master en Acceso a la Abogacia o LLM.
- 6+ anos de experiencia en department de M&A de despacho de primera linea.
- Amplios conocimientos de derecho mercantil espanol y derecho societario.
- Ingles C2 imprescindible (redaccion y negociacion de contratos en ingles).
- Orientacion al cliente y capacidad de gestion de proyectos complejos.

VALORABLE:
- LLM en universidad extranjera (UK, EEUU).
- Experiencia en operaciones de private equity o venture capital.
- Conocimientos de derecho de la competencia (M&A antitrust).

OFRECEMOS:
- Salario: EUR 75.000 - EUR 100.000 brutos/ano segun experiencia.
- Madrid (presencial con flexibilidad).
- Plan de carrera hacia associate y socio, formacion continua.


================================================================================
OFERTA 10 -- Psicologo/a Clinico/a - Unidad de Salud Mental
Empresa: Hospital Quironsalud Barcelona
================================================================================
Incorporamos un/a psicologo/a clinico/a para nuestra unidad de salud mental
de adultos en el centro hospitalario de Barcelona.

RESPONSABILIDADES:
- Evaluacion psicologica y diagnostico de pacientes adultos con trastornos mentales.
- Intervencion psicoterapeutica individual y grupal (TCC, ACT, terapia de esquemas).
- Colaboracion en equipo interdisciplinar (psiquiatria, trabajo social, enfermeria).
- Elaboracion de informes clinicos y participacion en sesiones clinicas del servicio.
- Posibilidad de supervisar alumnos en practicas.

REQUISITOS:
- Grado en Psicologia + Master en Psicologia General Sanitaria o especializacion PIR.
- Numero de colegiado/a en regla.
- Formacion acreditada en algun modelo de psicoterapia basado en evidencia (TCC, ACT, DBT...).
- 2+ anos de experiencia clinica en salud mental adultos.
- Habilidades de trabajo en equipo interdisciplinar.

VALORABLE:
- Especializacion PIR (Psicologo Interno Residente).
- Formacion en EMDR.
- Experiencia en trastorno de personalidad (TLP) o trastornos de la conducta alimentaria.

OFRECEMOS:
- Salario: EUR 35.000 - EUR 45.000 brutos/ano segun experiencia.
- Barcelona (presencial).
- Formacion continuada, supervision clinica interna, acceso a biblioteca y recursos digitales.


================================================================================
OFERTA 11 -- Enfermero/a de Urgencias - Hospital publico
Empresa: Hospital Universitario La Paz -- Madrid (SAS/SERMAS)
================================================================================
El Servicio Madrileno de Salud (SERMAS) convoca plaza de enfermero/a para el
Servicio de Urgencias del Hospital Universitario La Paz.

RESPONSABILIDADES:
- Atencion de enfermeria a pacientes adultos en urgencias hospitalarias de nivel III.
- Realizacion del triaje Manchester al ingreso del paciente.
- Aplicacion de protocolos de soporte vital avanzado (ACLS).
- Colaboracion en el equipo de reanimacion cardiopulmonar del servicio.
- Registro de actividad en historia clinica electronica (HCE).

REQUISITOS:
- Grado en Enfermeria homologado.
- Numero de colegiado/a en regla.
- Acreditacion vigente en Soporte Vital Avanzado (ACLS/SVA).
- Formacion en Triaje Manchester o equivalente.
- Experiencia previa en urgencias hospitalarias (minimo 1 ano).
- Capacidad de trabajo en turno rotatorio (mananana, tarde, noche).

VALORABLE:
- Master en Enfermeria de Urgencias, Emergencias y Cuidados Criticos.
- Experiencia en SAMUR, SVA o UVI movil.
- Conocimiento del sistema informatico SELENE.

OFRECEMOS:
- Salario segun convenio SERMAS (EUR 28.000 - EUR 34.000 brutos/ano + complementos de turnicidad y nocturnidad).
- Contrato indefinido (plaza fija del SERMAS).
- Formacion continuada, acceso a cursos del SERMAS.


================================================================================
OFERTA 12 -- Profesor/a de Lengua Castellana y Literatura - Secundaria/Bachillerato
Empresa: Colegio Internacional San Patricio -- Madrid
================================================================================
El Colegio Internacional San Patricio busca profesor/a de Lengua Castellana y
Literatura para Educacion Secundaria y Bachillerato (curso 2026/27).

RESPONSABILIDADES:
- Impartir Lengua Castellana y Literatura en ESO (3 y 4) y Bachillerato (1 y 2).
- Preparar al alumnado para las Pruebas de Acceso a la Universidad (PAU).
- Implementar metodologias activas e innovadoras (ABP, flipped classroom, etc.).
- Tutorizar un grupo-clase y coordinar con orientacion y familias.
- Participar en proyectos interdisciplinares del centro.

REQUISITOS:
- Grado en Filologia Hispanica, Filologia Espanola o similares.
- Master en Formacion del Profesorado (especialidad Lengua y Literatura).
- Experiencia docente minima de 2 anos en Secundaria.
- Conocimiento de metodologias activas e innovacion educativa.
- Carnet de conducir y residencia o disponibilidad en Madrid.

VALORABLE:
- Acceso al cuerpo de profesores de E.S. o funcionario de carrera.
- Habilitacion CLIL para impartir en ingles.
- Competencia digital docente acreditada (DigCompEdu, nivel B1 o superior).

OFRECEMOS:
- Salario: EUR 32.000 - EUR 42.000 brutos/ano segun experiencia y complementos.
- Centro concertado con proyecto educativo solido y buen clima de trabajo.
- Formacion continua, acceso a plataformas educativas digitales.


================================================================================
OFERTA 13 -- Jefe de Obra / Project Manager de Construccion
Empresa: Metrovacesa -- Madrid / Valencia
================================================================================
Importante promotora inmobiliaria busca Jefe de Obra con experiencia en
residencial de obra nueva para liderar proyectos en Madrid o Valencia.

RESPONSABILIDADES:
- Gestionar la ejecucion integral de promociones residenciales (100-300 viviendas).
- Controlar plazo, coste y calidad de obra segun presupuesto y planning aprobados.
- Coordinar y supervisar subcontratas, proveedores y equipos en obra.
- Interlocucion con direccion facultativa, promotor y administracion publica.
- Llevar documentacion tecnica, actas y reporting mensual a la promotora.

REQUISITOS:
- Titulacion: Arquitecto Tecnico / Ingeniero de Edificacion (colegiado).
- 5+ anos de experiencia como Jefe de Obra en residencial.
- Conocimiento de metodologia de control de costes y planificacion (MS Project, Presto).
- Dominio de Autodesk Revit / BIM (nivel usuario).
- Capacidad organizativa, liderazgo de equipos y orientacion a resultados.

VALORABLE:
- PMP o certificacion en gestion de proyectos.
- Experiencia con metodologia Lean Construction o Last Planner System.
- Conocimiento del mercado valenciano o madrileno.

OFRECEMOS:
- Salario: EUR 50.000 - EUR 65.000 brutos/ano + variable por objetivos.
- Vehiculo de empresa, telefono y equipos de trabajo.
- Madrid o Valencia (presencial en obra con flexibilidad).


================================================================================
OFERTA 14 -- Editor/a de Contenidos SEO - Medio Digital
Empresa: Cinco Dias / Grupo Prisa -- Madrid
================================================================================
El diario economico Cinco Dias busca un/a editor/a de contenidos especializado/a
en SEO para liderar la estrategia de contenido organico del medio digital.

RESPONSABILIDADES:
- Definir y ejecutar la estrategia de contenidos SEO del medio.
- Producir y editar articulos de economia, empresas y finanzas (6-8 semana).
- Analizar rendimiento con Google Search Console, GA4 y Semrush.
- Coordinar a un equipo de 4-6 redactores y colaboradores freelance.
- Identificar oportunidades de keywords y tendencias de busqueda.

REQUISITOS:
- Grado en Periodismo, Comunicacion o similar.
- 4+ anos de experiencia en periodismo digital economico o de contenidos.
- Conocimientos solidos de SEO editorial (on-page, linkbuilding, arquitectura web).
- Dominio de herramientas SEO: Semrush, Ahrefs o Screaming Frog.
- Manejo de CMS (WordPress preferiblemente).
- Cultura de datos: Google Analytics 4, GSC, Looker Studio.

VALORABLE:
- Especializacion en periodismo economico/financiero.
- Experiencia en periodismo de datos (Python basico, Google Sheets avanzado).
- Experiencia en newsletters y estrategia de audiencias.

OFRECEMOS:
- Salario: EUR 38.000 - EUR 50.000 brutos/ano.
- Madrid (hibrido: 3 dias presencial, 2 remoto).
- Seguro medico, acceso a formacion y eventos del sector.

================================================================================
"""


def generate_all_offers():
    path = OUTPUT_DIR / "ofertas-trabajo.txt"
    content = OFFERS.strip() + "\n" + OFFERS_NONTEC.strip() + "\n"
    path.write_text(content, encoding="utf-8")
    print("OK ofertas-trabajo.txt (16 ofertas en total)")


# ─── Main ────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print(f"\nGenerando archivos en: {OUTPUT_DIR}\n")
    cv_01_backend_senior()
    cv_02_junior_frontend()
    cv_03_data_scientist()
    cv_04_devops_engineer()
    cv_05_product_manager()
    cv_06_ux_designer()
    cv_07_marketing_digital()
    cv_08_analista_financiero()
    cv_09_abogado_senior()
    cv_10_psicologa_clinica()
    cv_11_enfermero_urgencias()
    cv_12_docente_eso()
    cv_13_arquitecto_tecnico()
    cv_14_periodista()
    generate_all_offers()
    print(f"\n¡Listo! 14 CVs + 1 archivo de ofertas en {OUTPUT_DIR}")
