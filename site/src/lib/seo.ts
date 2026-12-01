export const SITE = {
  url: 'https://ashutoshwahane.dev',
  name: 'Ashutosh Wahane',
  defaultImage: 'https://ashutoshwahane.dev/og-default.jpg',
};

export const person = {
  '@type': 'Person',
  '@id': 'https://ashutoshwahane.dev/#person',
  name: 'Ashutosh Wahane',
  url: 'https://ashutoshwahane.dev/',
  image: 'https://ashutoshwahane.dev/home/portrait.webp',
  jobTitle: 'Solo Dev',
  worksFor: { '@type': 'Organization', name: 'buildbyashu' },
  address: { '@type': 'PostalAddress', addressLocality: 'Mumbai', addressCountry: 'IN' },
  knowsAbout: ['Android', 'Kotlin', 'Kotlin Multiplatform', 'iOS', 'SwiftUI'],
  sameAs: [
    'https://github.com/Ashutoshwahane',
    'https://www.linkedin.com/in/ashutoshwahane/',
    'https://x.com/buildbyashu',
    'https://www.instagram.com/buildbyashu/',
    'https://www.youtube.com/@BuildbyAshu',
    'https://apps.apple.com/in/developer/ashutosh-wahane/id6811555473',
    'https://play.google.com/store/apps/developer?id=CypherNerd404+Developer',
  ],
};

export const website = {
  '@type': 'WebSite',
  '@id': 'https://ashutoshwahane.dev/#website',
  url: 'https://ashutoshwahane.dev/',
  name: 'Ashutosh Wahane',
  publisher: { '@id': 'https://ashutoshwahane.dev/#person' },
};

export const ld = (...nodes: object[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes });
