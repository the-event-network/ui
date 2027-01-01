import type { LegalContentShape } from "./en";
import type { Localized } from "./types";

export const legalEs: Localized<LegalContentShape> = {
  lastUpdated: "Última actualización: 31 de diciembre de 2026",
  privacy: {
    title: "Política de privacidad",
    intro:
      "Esta política explica qué información recolecta The Event Network a través de la app Android, la app web y este sitio, cómo la usamos y qué opciones tienes.",
    sections: {
      scope: {
        heading: "Alcance",
        blocks: {
          summary:
            "The Event Network es una app gratuita para crear y encontrar eventos sociales. Esta política aplica a la app Android, la versión web disponible en /app y este sitio.",
        },
      },
      collected: {
        heading: "Información que recolectamos",
        blocks: {
          account:
            "Cuenta y perfil: nombre de usuario, correo electrónico, teléfono, nombre y apellido, fecha de nacimiento, contraseña almacenada como hash bcrypt, foto de perfil, país, idioma, preferencias de categorías y tu calificación de perfil.",
          events:
            "Eventos que creas o a los que te unes: título, descripción, imagen, categoría, fechas de inicio y fin, texto de ubicación, ciudad, país, coordenadas en el mapa, rango de edad, costo opcional, link de pago y fecha límite opcionales, marca de evento privado y la lista de invitados que se unieron.",
          photos:
            "Fotos: las imágenes de perfil y de eventos se suben a Cloudinary. Guardamos la URL de la imagen, no el archivo.",
          contacts:
            "Contactos: si eliges buscar amigos, la app lee los contactos de tu dispositivo y envía solo direcciones de correo y teléfonos, hasta 500 de cada uno, a nuestro endpoint de coincidencias (POST /api/users/match-contacts) para encontrar personas ya registradas. No almacenamos los contactos que envías; las amistades encontradas se guardan como referencias entre cuentas de usuario.",
          location:
            "Ubicación aproximada: nuestro endpoint de geolocalización (GET /api/geo) estima un país, ciudad y coordenadas aproximados a partir de la IP de tu solicitud, o usa el país de tu perfil cuando está definido, para elegir qué feed de país ves. Esa estimación no se guarda en tu perfil.",
          session:
            "Token de sesión: al iniciar sesión, un token de sesión se guarda en tu dispositivo usando almacenamiento seguro en Android y almacenamiento del navegador en la web.",
          logs: "Registros técnicos: nuestros servidores pueden registrar datos básicos de la solicitud como IP, hora, URL pedida y agente de usuario para seguridad y diagnóstico.",
        },
      },
      use: {
        heading: "Cómo usamos la información",
        blocks: {
          purposes: [
            "Para crear y proteger tu cuenta y mantener tu sesión iniciada.",
            "Para mostrar eventos, listas de invitados, comentarios y calificaciones, y para encontrar amigos registrados a partir de los contactos que decidas enviar.",
            "Para elegir un feed de país y mostrar la ubicación de los eventos en un mapa.",
            "Para operar, proteger y mejorar el servicio, y para cumplir obligaciones legales.",
          ],
        },
      },
      storage: {
        heading: "Almacenamiento y seguridad",
        blocks: {
          infrastructure:
            "Los datos de cuenta y eventos se guardan en una base de datos MongoDB Atlas. Las contraseñas se almacenan con hash bcrypt y el acceso a los datos de producción está restringido. Ningún método de transmisión o almacenamiento es completamente seguro, por lo que no podemos garantizar seguridad absoluta.",
        },
      },
      thirdParties: {
        heading: "Servicios de terceros",
        blocks: {
          providers: [
            "MongoDB Atlas: alojamiento de la base de datos.",
            "Cloudinary: alojamiento y entrega de imágenes.",
            "OpenStreetMap Nominatim: conversión de direcciones de eventos en coordenadas de mapa.",
            "Netlify: alojamiento de este sitio y proxy de las solicitudes /api.",
            "Google Fonts: este sitio carga archivos de fuentes desde Google, que recibe tu IP y datos del navegador como parte de la solicitud.",
            "Google Play: si instalas la app desde Google Play, Google procesa la instalación según sus propias políticas.",
          ],
          noSale:
            "No vendemos tus datos personales, no mostramos anuncios y no usamos cookies publicitarias ni de seguimiento en este sitio.",
        },
      },
      retention: {
        heading: "Retención",
        blocks: {
          account:
            "Conservamos los datos de tu cuenta y perfil mientras tu cuenta exista. Cuando eliminas tu cuenta, se borran los datos descritos en la página de eliminación de cuenta.",
          requests:
            "Si nos contactas por correo, conservamos la conversación el tiempo necesario para atender tu solicitud.",
          logs: "Los registros técnicos básicos y las copias de respaldo pueden permanecer por un período limitado antes de sobrescribirse o eliminarse.",
        },
      },
      rights: {
        heading: "Tus derechos y opciones",
        blocks: {
          inApp:
            "Puedes editar tu perfil en la app, cambiar o revocar permisos como el acceso a contactos en los ajustes de tu dispositivo y eliminar tu cuenta en cualquier momento desde Perfil, Eliminar cuenta.",
          requests: {
            emailLink:
              "También puedes solicitar acceso, corrección o eliminación de tus datos personales escribiendo a {{email}} desde el correo vinculado a tu cuenta. Respondemos dentro de 30 días.",
          },
        },
      },
      children: {
        heading: "Menores",
        blocks: {
          statement:
            "El servicio no está dirigido a menores. Si crees que un menor nos proporcionó datos personales, contáctanos y los eliminaremos.",
        },
      },
      changes: {
        heading: "Cambios en esta política",
        blocks: {
          update:
            "Podemos actualizar esta política a medida que cambia el servicio. Publicaremos la nueva versión en esta página con su fecha de actualización.",
        },
      },
      contact: {
        heading: "Contacto",
        blocks: {
          reachUs: {
            emailLink:
              "Para preguntas o solicitudes de privacidad, escríbenos a {{email}}.",
          },
        },
      },
    },
  },
  terms: {
    title: "Términos del servicio",
    intro:
      "Estos términos rigen tu uso de la app y el sitio de The Event Network. Al usarlos, aceptas estos términos.",
    sections: {
      acceptance: {
        heading: "Aceptación",
        blocks: {
          statement:
            "Al crear una cuenta o usar la app Android, la app web o este sitio, aceptas estos términos. Si no estás de acuerdo, no uses el servicio.",
        },
      },
      eligibility: {
        heading: "Elegibilidad",
        blocks: {
          statement:
            "Debes poder celebrar un acuerdo vinculante y cumplir las leyes que te aplican. No uses el servicio si esas leyes no te lo permiten.",
        },
      },
      acceptableUse: {
        heading: "Uso aceptable",
        blocks: {
          rules: [
            "No uses el servicio para actividades ilegales, dañinas, acosadoras o engañosas.",
            "No suplantes a otras personas ni publiques eventos con información falsa.",
            "No envíes invitaciones no solicitadas ni extraigas datos del servicio.",
            "No subas contenido ilegal, ofensivo o que infrinja derechos.",
            "No intentes acceder a otras cuentas, evadir la seguridad ni interrumpir el servicio.",
          ],
        },
      },
      userContent: {
        heading: "Tu contenido",
        blocks: {
          ownership:
            "Eres dueño de los eventos, fotos, comentarios y calificaciones que creas y publicas.",
          licence:
            "Al publicar contenido nos otorgas una licencia no exclusiva y mundial para alojar, almacenar, mostrar y distribuir ese contenido según sea necesario para operar el servicio. Esta licencia termina cuando eliminas el contenido o tu cuenta, salvo que las imágenes que ya subiste y que están almacenadas en Cloudinary pueden seguir accesibles en sus URLs, y las copias de respaldo pueden permanecer por un período limitado.",
          responsibility:
            "Eres responsable de tener los derechos sobre el contenido que subes y de lo que publicas.",
        },
      },
      payments: {
        heading: "Costos de eventos y pagos",
        blocks: {
          free: "La app y el sitio son gratuitos. No hay pagos dentro de la app, tarifas ni anuncios.",
          links:
            "Quien crea un evento puede agregar un costo opcional, un link de pago y una fecha límite. Los links de pago abren un servicio externo de terceros y no participamos en esas transacciones.",
        },
      },
      thirdParties: {
        heading: "Servicios y links de terceros",
        blocks: {
          providers: [
            "Las ubicaciones de eventos se geocodifican con OpenStreetMap Nominatim.",
            "Las fotos se alojan en Cloudinary.",
            "La app Android puede distribuirse a través de Google Play.",
            "Los links de pago y otros links externos llevan a sitios de terceros regidos por sus propios términos.",
          ],
          responsibility:
            "No somos responsables del contenido, los términos ni las prácticas de servicios de terceros.",
        },
      },
      availability: {
        heading: "Disponibilidad y estado del servicio",
        blocks: {
          service:
            "El servicio se ofrece tal cual y según disponibilidad, sin garantías de ningún tipo. Podemos cambiar, suspender o discontinuar funciones en cualquier momento.",
        },
      },
      liability: {
        heading: "Limitación de responsabilidad",
        blocks: {
          limit:
            "En la medida máxima permitida por la ley aplicable, no somos responsables de daños indirectos, incidentales o consecuentes, ni de pérdida de datos o ganancias, derivados de tu uso del servicio.",
        },
      },
      termination: {
        heading: "Terminación y eliminación de cuenta",
        blocks: {
          account:
            "Puedes dejar de usar el servicio y eliminar tu cuenta en cualquier momento desde Perfil, Eliminar cuenta. Podemos suspender o cancelar cuentas que violen estos términos.",
        },
      },
      changes: {
        heading: "Cambios en estos términos",
        blocks: {
          update:
            "Podemos actualizar estos términos. La versión actualizada se publicará en esta página con su fecha de actualización, y el uso continuado después de los cambios implica que aceptas los nuevos términos.",
        },
      },
      contact: {
        heading: "Contacto",
        blocks: {
          reachUs: {
            emailLink: "Preguntas sobre estos términos: {{email}}.",
          },
        },
      },
    },
  },
  accountDeletion: {
    title: "Eliminar tu cuenta",
    intro:
      "Puedes eliminar tu cuenta de The Event Network en la app en cualquier momento, o pedirnos que la eliminemos por correo.",
    sections: {
      inApp: {
        heading: "Eliminar tu cuenta en la app",
        blocks: {
          steps: [
            "Abre tu perfil y elige Eliminar cuenta.",
            "Confirma la eliminación. La app envía DELETE /api/users/me con tu token de sesión.",
          ],
          result:
            "La eliminación es inmediata y permanente. Se cierra tu sesión y la cuenta no se puede restaurar.",
        },
      },
      deleted: {
        heading: "Qué se elimina",
        blocks: {
          items: [
            "Los datos de tu cuenta y perfil: nombre de usuario, correo, teléfono, nombre, fecha de nacimiento, hash de contraseña, referencia a tu foto de perfil, país, idioma y preferencias de categorías.",
            "Los eventos que creaste.",
            "Tus comentarios y calificaciones.",
            "Tus registros de asistencia a eventos.",
            "Tus referencias en listas de amigos de otros usuarios y en listas de invitados de eventos.",
          ],
        },
      },
      kept: {
        heading: "Qué no se elimina",
        blocks: {
          items: [
            "Las imágenes que subiste permanecen en el CDN de Cloudinary y siguen accesibles en sus URLs.",
            "Los eventos y comentarios creados por otros usuarios permanecen en el servicio.",
            "Los registros técnicos básicos pueden permanecer por un período limitado.",
          ],
        },
      },
      email: {
        heading: "Eliminar tu cuenta por correo",
        blocks: {
          request: {
            emailLink:
              "Si no puedes acceder a la app, envía una solicitud desde el correo vinculado a tu cuenta a {{email}} y pídenos eliminar tu cuenta.",
          },
          timeframe:
            "Atendemos estas solicitudes dentro de 30 días y podemos pedirte que confirmes la titularidad de la cuenta antes de continuar.",
        },
      },
      contact: {
        heading: "Preguntas",
        blocks: {
          reachUs: {
            emailLink:
              "Si tienes preguntas sobre la eliminación de cuenta, escribe a {{email}}.",
          },
        },
      },
    },
  },
};
