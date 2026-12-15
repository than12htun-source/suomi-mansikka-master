import { Calendar, Sparkles, Droplets, Bug, BookOpen, Sprout } from 'lucide-react';

// The list of sections. Home page cards, the navigation bar and every page title
// are generated from this array.
//
// TO ADD A NEW SECTION:
//   1. Add an entry below (id, href, icon, titles, description).
//   2. Create app/<href>/page.js (copy any existing section page).
//   3. Create components/sections/<Name>Content.jsx with the page content.
// Nothing else needs to change.

export const SECTIONS = [
  {
    id: 'calendar',
    href: '/calendar',
    icon: Calendar,
    title: { fi: 'Ekologia · Viljelykalenteri ja viljelykäytännöt', en: 'Ecology · Cropping calendar & Agronomic practice' },
    desc: {
      fi: 'Kuukausittainen viljelykalenteri ja suomalaisiin suosituksiin perustuvat mansikanviljelyn käytännöt.',
      en: 'A month-by-month cropping calendar with recommended Finnish strawberry-growing practices.',
    },
  },
  {
    id: 'cultivars',
    href: '/cultivars',
    icon: Sparkles,
    title: { fi: 'Lajikkeet ja vyöhykkeet', en: 'Varieties and Zones' },
    desc: {
      fi: 'Suositellut mansikkalajikkeet ja Suomen viralliset kasvuvyöhykkeet I–VIII.',
      en: 'Recommended strawberry varieties and Finland’s official growing zones I–VIII.',
    },
  },
  {
    id: 'soil-water',
    href: '/soil-water',
    icon: Droplets,
    title: { fi: 'Maa- ja vesihoito', en: 'Soil and Water Management' },
    desc: {
      fi: 'Maanparannus, kohopenkit ja tippukastelun vedentarvelaskuri.',
      en: 'Soil preparation, raised beds and a drip-irrigation water calculator.',
    },
  },
  {
    id: 'tunnel-system',
    href: '/tunnel-system',
    icon: Sprout,
    title: { fi: 'Tunneliviljely', en: 'Tunnel System' },
    desc: {
      fi: 'Tutustu mansikan korkeisiin ja mataliin tunneleihin sekä niiden vertailuun.',
      en: 'Explore walk-in high tunnels and low tunnels for strawberry production.',
    },
    children: [
      { id: 'ordinary-tunnel', href: '/tunnel-system/ordinary', title: { fi: 'Tavallinen tunneli', en: 'Ordinary Tunnel' } },
      { id: 'low-tunnel', href: '/low-tunnel', title: { fi: 'Matalatunneli', en: 'Low Tunnel System' } },
    ],
  },
  {
    id: 'protection',
    href: '/protection',
    icon: Bug,
    title: { fi: 'Tautien ja tuholaisten torjunta', en: 'Pest and Disease Management' },
    desc: {
      fi: 'Tunnista yleisimmät taudit ja tuholaiset kuvista ja saat torjuntaohjeet.',
      en: 'Recognize the most common diseases and pests from pictures and get control advice.',
    },
  },
  {
    id: 'links',
    href: '/links',
    icon: BookOpen,
    title: { fi: 'Hyödylliset linkit', en: 'Useful Links' },
    desc: {
      fi: 'Luken, Ruokaviraston ja marjanviljelijöiden viralliset tietolähteet.',
      en: 'Official sources from Luke, the Finnish Food Authority and berry growers.',
    },
  },
];

export const getSection = (id) => SECTIONS.find((s) => s.id === id);
