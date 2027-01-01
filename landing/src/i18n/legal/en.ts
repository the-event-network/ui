import type { LegalDocuments } from "./types";

export const legalEn = {
  lastUpdated: "Last updated: December 31, 2026",
  privacy: {
    title: "Privacy Policy",
    intro:
      "This policy explains what information The Event Network collects through the Android app, the web app and this website, how we use it, and the choices you have.",
    sections: {
      scope: {
        heading: "Scope",
        blocks: {
          summary:
            "The Event Network is a free app for creating and finding social events. This policy applies to the Android app, the web version available at /app and this website.",
        },
      },
      collected: {
        heading: "Information we collect",
        blocks: {
          account:
            "Account and profile: username, email address, phone number, first and last name, birthdate, password stored as a bcrypt hash, profile photo, country, language, category preferences and your profile rating.",
          events:
            "Events you create or join: title, description, image, category, start and end dates, location text, city, country, map coordinates, age range, optional cost, optional payment link and deadline, private flag, and the list of guests who joined.",
          photos:
            "Photos: profile and event images are uploaded to Cloudinary. We store the image URL, not the file itself.",
          contacts:
            "Contacts: if you choose to find friends, the app reads contacts on your device and sends only email addresses and phone numbers, up to 500 of each, to our match-contacts endpoint (POST /api/users/match-contacts) to find people already registered. We do not store the contacts you send; found friendships are stored as references between user accounts.",
          location:
            "Approximate location: our geo endpoint (GET /api/geo) estimates an approximate country, city and coordinates from your request IP address, or uses the country in your profile when it is set, to choose which country feed you see. This estimate is not saved to your profile.",
          session:
            "Session token: when you sign in, a session token is stored on your device using secure storage on Android and browser storage on the web.",
          logs: "Technical logs: our servers may record basic request data such as IP address, time, requested URL and user agent for security and troubleshooting.",
        },
      },
      use: {
        heading: "How we use information",
        blocks: {
          purposes: [
            "To create and secure your account and keep you signed in.",
            "To show events, guest lists, comments and ratings, and to find registered friends from the contacts you choose to send.",
            "To choose a country feed and to show event locations on a map.",
            "To operate, protect and improve the service, and to meet legal obligations.",
          ],
        },
      },
      storage: {
        heading: "Storage and security",
        blocks: {
          infrastructure:
            "Account and event data are stored in a MongoDB Atlas database. Passwords are hashed with bcrypt and access to production data is restricted. No method of transmission or storage is fully secure, so we cannot guarantee absolute security.",
        },
      },
      thirdParties: {
        heading: "Third-party services",
        blocks: {
          providers: [
            "MongoDB Atlas: database hosting.",
            "Cloudinary: image hosting and delivery.",
            "OpenStreetMap Nominatim: converting event addresses into map coordinates.",
            "Netlify: hosting this website and proxying /api requests.",
            "Google Fonts: this website loads font files from Google, which receives your IP address and browser details as part of the request.",
            "Google Play: if you install the app from Google Play, Google processes the installation under its own policies.",
          ],
          noSale:
            "We do not sell your personal data, we do not show ads and we do not use advertising or tracking cookies on this website.",
        },
      },
      retention: {
        heading: "Retention",
        blocks: {
          account:
            "We keep your account and profile data while your account exists. When you delete your account, the data described on the Account deletion page is removed.",
          requests:
            "If you contact us by email, we keep the correspondence as long as needed to handle your request.",
          logs: "Basic technical logs and backups may remain for a limited period before they are overwritten or deleted.",
        },
      },
      rights: {
        heading: "Your rights and choices",
        blocks: {
          inApp:
            "You can edit your profile in the app, change or revoke permissions such as contacts access in your device settings, and delete your account at any time from Profile, Delete account.",
          requests: {
            emailLink:
              "You can also request access to, correction of, or deletion of your personal data, by writing to {{email}} from the email address linked to your account. We answer within 30 days.",
          },
        },
      },
      children: {
        heading: "Children",
        blocks: {
          statement:
            "The service is not directed to children. If you believe a child has provided personal data to us, contact us and we will delete it.",
        },
      },
      changes: {
        heading: "Changes to this policy",
        blocks: {
          update:
            "We may update this policy as the service changes. We will publish the new version on this page with its updated date.",
        },
      },
      contact: {
        heading: "Contact",
        blocks: {
          reachUs: {
            emailLink:
              "For privacy questions or requests, email us at {{email}}.",
          },
        },
      },
    },
  },
  terms: {
    title: "Terms of Service",
    intro:
      "These terms govern your use of The Event Network app and website. By using them, you accept these terms.",
    sections: {
      acceptance: {
        heading: "Acceptance",
        blocks: {
          statement:
            "By creating an account or using the Android app, the web app or this website, you agree to these terms. If you do not agree, do not use the service.",
        },
      },
      eligibility: {
        heading: "Eligibility",
        blocks: {
          statement:
            "You must be able to form a binding agreement and comply with the laws that apply to you. Do not use the service if you are not allowed to under those laws.",
        },
      },
      acceptableUse: {
        heading: "Acceptable use",
        blocks: {
          rules: [
            "Do not use the service for unlawful, harmful, harassing or deceptive activity.",
            "Do not impersonate others or publish events with false information.",
            "Do not send unsolicited invitations or scrape data from the service.",
            "Do not upload illegal, offensive or infringing content.",
            "Do not try to access other accounts, bypass security or disrupt the service.",
          ],
        },
      },
      userContent: {
        heading: "Your content",
        blocks: {
          ownership:
            "You own the events, photos, comments and ratings you create and publish.",
          licence:
            "By publishing content you grant us a non-exclusive, worldwide licence to host, store, display and distribute that content as needed to operate the service. This licence ends when you delete the content or your account, except that images you already uploaded and that are stored on Cloudinary may remain accessible at their URLs, and backups may persist for a limited period.",
          responsibility:
            "You are responsible for having the rights to the content you upload and for what you publish.",
        },
      },
      payments: {
        heading: "Event costs and payments",
        blocks: {
          free: "The app and website are free. There are no in-app payments, fees or advertisements.",
          links:
            "Event creators may add an optional cost, payment link and deadline to an event. Payment links open an external third-party service and we are not part of those transactions.",
        },
      },
      thirdParties: {
        heading: "Third-party services and links",
        blocks: {
          providers: [
            "Event locations are geocoded with OpenStreetMap Nominatim.",
            "Photos are hosted by Cloudinary.",
            "The Android app may be distributed through Google Play.",
            "Payment links and other external links lead to third-party sites governed by their own terms.",
          ],
          responsibility:
            "We are not responsible for the content, terms or practices of third-party services.",
        },
      },
      availability: {
        heading: "Availability and service status",
        blocks: {
          service:
            "The service is provided as is and as available, without warranties of any kind. We may change, suspend or discontinue features at any time.",
        },
      },
      liability: {
        heading: "Limitation of liability",
        blocks: {
          limit:
            "To the maximum extent permitted by applicable law, we are not liable for indirect, incidental or consequential damages, or for loss of data or profits, arising from your use of the service.",
        },
      },
      termination: {
        heading: "Termination and account deletion",
        blocks: {
          account:
            "You can stop using the service and delete your account at any time from Profile, Delete account. We may suspend or terminate accounts that violate these terms.",
        },
      },
      changes: {
        heading: "Changes to these terms",
        blocks: {
          update:
            "We may update these terms. The updated version will be published on this page with its updated date, and continued use after changes means you accept the new terms.",
        },
      },
      contact: {
        heading: "Contact",
        blocks: {
          reachUs: {
            emailLink: "Questions about these terms: {{email}}.",
          },
        },
      },
    },
  },
  accountDeletion: {
    title: "Delete your account",
    intro:
      "You can delete your The Event Network account in the app at any time, or ask us to delete it by email.",
    sections: {
      inApp: {
        heading: "Delete your account in the app",
        blocks: {
          steps: [
            "Open your profile and select Delete account.",
            "Confirm the deletion. The app then sends DELETE /api/users/me with your session token.",
          ],
          result:
            "Deletion is immediate and permanent. You are signed out and the account cannot be restored.",
        },
      },
      deleted: {
        heading: "What is deleted",
        blocks: {
          items: [
            "Your account and profile details: username, email, phone, name, birthdate, password hash, profile photo reference, country, language and category preferences.",
            "Events you created.",
            "Your comments and ratings.",
            "Your attendance records for events.",
            "Your references in other users' friend lists and event guest lists.",
          ],
        },
      },
      kept: {
        heading: "What is not deleted",
        blocks: {
          items: [
            "Images you uploaded stay on the Cloudinary CDN and remain reachable at their URLs.",
            "Events and comments created by other users stay on the service.",
            "Basic technical logs may remain for a limited period.",
          ],
        },
      },
      email: {
        heading: "Delete your account by email",
        blocks: {
          request: {
            emailLink:
              "If you cannot access the app, send a request from the email address linked to your account to {{email}} and ask us to delete your account.",
          },
          timeframe:
            "We handle these requests within 30 days and may ask you to confirm ownership of the account before proceeding.",
        },
      },
      contact: {
        heading: "Questions",
        blocks: {
          reachUs: {
            emailLink:
              "If you have questions about account deletion, contact {{email}}.",
          },
        },
      },
    },
  },
} as const satisfies LegalDocuments;

export type LegalContentShape = typeof legalEn;
