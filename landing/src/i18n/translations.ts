export type Language = "en" | "es";

export const en = {
  "meta.title": "The Event Network",
  "meta.description":
    "Plan, invite, share, and fund your events — all from one place.",
  "common.appName": "The Event Network",
  "nav.home": "Home",
  "nav.about": "About",
  "nav.openWebApp": "Open Web App",
  "nav.download": "Download",
  "nav.toggleMenu": "Toggle menu",
  "nav.closeMenu": "Close menu",
  "nav.language": "Language",
  "lang.english": "English",
  "lang.spanish": "Español",
  "footer.copy": "© {{year}} The Event Network. All rights reserved.",
  "redirect.opening": "Opening The Event Network app…",
  "home.badge": "Now available on Android",
  "home.heroTitleBefore": "Events that ",
  "home.heroTitleHighlight": "bring people together",
  "home.heroSubtitle":
    "Plan, invite, share, and fund your events — all from one place. The Event Network makes organizing social gatherings effortless.",
  "home.downloadAndroid": "Download for Android",
  "home.learnMore": "Learn more",
  "home.heroImageAlt": "The Event Network app screenshot",
  "home.featuresLabel": "Features",
  "home.featuresTitle": "Everything you need to host great events",
  "home.featuresDesc":
    "From birthday parties to business conferences, The Event Network gives you the tools to make every gathering memorable.",
  "home.feature1Title": "Create Events",
  "home.feature1Desc":
    "Set up events in seconds — date, time, location, and everything your guests need to know.",
  "home.feature2Title": "Invite & RSVP",
  "home.feature2Desc":
    "Send invitations to your contacts and track attendance with real-time RSVP updates.",
  "home.feature3Title": "Share Everywhere",
  "home.feature3Desc":
    "Spread the word on social media and messaging platforms with a single tap.",
  "home.feature4Title": "Shared Funds",
  "home.feature4Desc":
    "Create collaborative funding pools so everyone can contribute to the event costs.",
  "home.feature5Title": "Stay Organized",
  "home.feature5Desc":
    "No more scattered emails or messages — all your event details in one place.",
  "home.feature6Title": "Smart Reminders",
  "home.feature6Desc":
    "Automated reminders keep your guests informed and your event on track.",
  "home.ctaTitle": "Ready to plan your next event?",
  "home.ctaDesc":
    "Join the network and start creating unforgettable experiences today.",
  "home.getAndroidApp": "Get the Android app",
  "home.openWebApp": "Open Web App",
  "home.backToTop": "Back to top",
  "about.label": "About",
  "about.title": "A smarter way to plan events",
  "about.desc":
    "The Event Network was built to eliminate the chaos of event planning — no more scattered messages, missed updates, or disorganized costs. Everything you need, in one place.",
  "about.feature1Title": "Create & Manage Events",
  "about.feature1Desc":
    "Set up events with all the details — date, time, location, and description. Edit or update your events at any time, keeping guests always informed about the latest plans.",
  "about.feature2Title": "Invite Your Contacts",
  "about.feature2Desc":
    "Send personalized invitations to your contacts directly through the app. Track RSVPs in real time so you always know how many people are coming.",
  "about.feature3Title": "Share Your Events",
  "about.feature3Desc":
    "Spread the word effortlessly — share event details on social media, messaging apps, or anywhere else with a single tap. Everyone stays informed and can confirm their attendance comfortably.",
  "about.feature4Title": "Collaborative Funding",
  "about.feature4Desc":
    "Create shared funds for your event and let participants contribute. Perfect for group gifts, venue rentals, or any shared expense — all managed transparently within the app.",
  "about.ctaTitle": "Try it for yourself",
  "about.ctaDesc":
    "Available on Android. Download the app and start planning today.",
  "about.downloadAndroid": "Download for Android",
  "about.backHome": "Back to Home",
  "download.label": "Download",
  "download.title": "Get The Event Network",
  "download.desc": "Choose your platform and start organizing events today.",
  "download.free": "Free",
  "download.androidTitle": "Android App",
  "download.androidDesc":
    "Download the native Android application for the full experience — create events, invite contacts, manage funds, and more.",
  "download.downloadApk": "Download APK",
  "download.noInstall": "No install required",
  "download.webTitle": "Web Version",
  "download.webDesc":
    "Access The Event Network directly from your browser — no installation needed. Works on any device with an internet connection.",
  "download.openWebApp": "Open Web App",
} as const;

export type TranslationKey = keyof typeof en;

export const es: Record<TranslationKey, string> = {
  "meta.title": "The Event Network",
  "meta.description":
    "Planifica, invita, comparte y financia tus eventos — todo en un solo lugar.",
  "common.appName": "The Event Network",
  "nav.home": "Inicio",
  "nav.about": "Acerca de",
  "nav.openWebApp": "Abrir app web",
  "nav.download": "Descargar",
  "nav.toggleMenu": "Abrir menú",
  "nav.closeMenu": "Cerrar menú",
  "nav.language": "Idioma",
  "lang.english": "English",
  "lang.spanish": "Español",
  "footer.copy": "© {{year}} The Event Network. Todos los derechos reservados.",
  "redirect.opening": "Abriendo la app The Event Network…",
  "home.badge": "Ya disponible en Android",
  "home.heroTitleBefore": "Eventos que ",
  "home.heroTitleHighlight": "reúnen a las personas",
  "home.heroSubtitle":
    "Planifica, invita, comparte y financia tus eventos — todo en un solo lugar. The Event Network hace que organizar reuniones sociales sea muy fácil.",
  "home.downloadAndroid": "Descargar para Android",
  "home.learnMore": "Saber más",
  "home.heroImageAlt": "Captura de la app The Event Network",
  "home.featuresLabel": "Funciones",
  "home.featuresTitle": "Todo lo que necesitas para organizar grandes eventos",
  "home.featuresDesc":
    "Desde fiestas de cumpleaños hasta conferencias de negocios, The Event Network te da las herramientas para que cada reunión sea memorable.",
  "home.feature1Title": "Crea eventos",
  "home.feature1Desc":
    "Configura eventos en segundos — fecha, hora, ubicación y todo lo que tus invitados necesitan saber.",
  "home.feature2Title": "Invita y confirma asistencia",
  "home.feature2Desc":
    "Envía invitaciones a tus contactos y sigue la asistencia con actualizaciones en tiempo real.",
  "home.feature3Title": "Comparte en todas partes",
  "home.feature3Desc":
    "Difunde el evento en redes sociales y apps de mensajería con un solo toque.",
  "home.feature4Title": "Fondos compartidos",
  "home.feature4Desc":
    "Crea fondos colaborativos para que todos puedan contribuir a los costos del evento.",
  "home.feature5Title": "Mantén todo organizado",
  "home.feature5Desc":
    "Se acabaron los correos y mensajes dispersos — todos los detalles de tu evento en un solo lugar.",
  "home.feature6Title": "Recordatorios inteligentes",
  "home.feature6Desc":
    "Los recordatorios automáticos mantienen informados a tus invitados y tu evento en marcha.",
  "home.ctaTitle": "¿Listo para planificar tu próximo evento?",
  "home.ctaDesc":
    "Únete a la red y empieza a crear experiencias inolvidables hoy.",
  "home.getAndroidApp": "Obtén la app Android",
  "home.openWebApp": "Abrir app web",
  "home.backToTop": "Volver arriba",
  "about.label": "Acerca de",
  "about.title": "Una forma más inteligente de planificar eventos",
  "about.desc":
    "The Event Network nació para eliminar el caos de organizar eventos — sin mensajes dispersos, actualizaciones perdidas ni costos desordenados. Todo lo que necesitas, en un solo lugar.",
  "about.feature1Title": "Crea y gestiona eventos",
  "about.feature1Desc":
    "Configura eventos con todos los detalles — fecha, hora, ubicación y descripción. Edita o actualiza tus eventos en cualquier momento, manteniendo a los invitados informados sobre los últimos planes.",
  "about.feature2Title": "Invita a tus contactos",
  "about.feature2Desc":
    "Envía invitaciones personalizadas a tus contactos directamente desde la app. Sigue las confirmaciones en tiempo real para saber siempre cuántas personas asistirán.",
  "about.feature3Title": "Comparte tus eventos",
  "about.feature3Desc":
    "Difunde la información sin esfuerzo — comparte los detalles del evento en redes sociales, apps de mensajería o donde quieras con un solo toque. Todos se mantienen informados y pueden confirmar su asistencia cómodamente.",
  "about.feature4Title": "Financiamiento colaborativo",
  "about.feature4Desc":
    "Crea fondos compartidos para tu evento y deja que los participantes contribuyan. Ideal para regalos grupales, alquiler de lugares o cualquier gasto compartido — todo gestionado de forma transparente dentro de la app.",
  "about.ctaTitle": "Pruébalo tú mismo",
  "about.ctaDesc":
    "Disponible en Android. Descarga la app y empieza a planificar hoy.",
  "about.downloadAndroid": "Descargar para Android",
  "about.backHome": "Volver al inicio",
  "download.label": "Descargar",
  "download.title": "Obtén The Event Network",
  "download.desc": "Elige tu plataforma y empieza a organizar eventos hoy.",
  "download.free": "Gratis",
  "download.androidTitle": "App Android",
  "download.androidDesc":
    "Descarga la aplicación nativa para Android y vive la experiencia completa — crea eventos, invita a tus contactos, gestiona fondos y más.",
  "download.downloadApk": "Descargar APK",
  "download.noInstall": "Sin instalación",
  "download.webTitle": "Versión web",
  "download.webDesc":
    "Accede a The Event Network directamente desde tu navegador — sin instalar nada. Funciona en cualquier dispositivo con conexión a internet.",
  "download.openWebApp": "Abrir app web",
};

export const dictionaries: Record<Language, Record<TranslationKey, string>> = {
  en,
  es,
};
