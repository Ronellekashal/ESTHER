export interface LocalGuestSeed {
  id: string;
  full_name: string;
  couple_or_family_name: string | null;
  country_code: string;
  whatsapp_number: string;
  whatsapp_e164: string;
  category_label: string;
  allocated_seats: number;
  rsvp_status: "pending" | "confirmed" | "declined";
  whatsapp_consent: boolean;
  access_token: string;
  checkin_code: string;
}

const RAW_GUESTS: Array<{ name: string; seats: number; category: string }> = [
  // Onglet : Première liste
  { name: "Couple Louis Kyalwe", seats: 2, category: "Amis" },
  { name: "Couple Albert Kamba", seats: 2, category: "Amis" },
  { name: "Couple Dr Guy Muswil (pasteur)", seats: 2, category: "Église" },
  { name: "Couple Paulin Tshibuyi", seats: 2, category: "Amis" },
  { name: "Couple Ir Élise Banza", seats: 2, category: "Amis" },
  { name: "Couple Patrick Bangwe", seats: 2, category: "Amis" },
  { name: "Couple Christian Tshilumba", seats: 2, category: "Amis" },
  { name: "Couple Eric Mbumb", seats: 2, category: "Amis" },
  { name: "Couple Chérubin Fan", seats: 2, category: "Famille du marié" },
  { name: "Couple John Kanyiki", seats: 2, category: "Amis" },
  { name: "Couple Tresor Bope", seats: 2, category: "Amis" },
  { name: "Couple Seth A Kashitu", seats: 2, category: "Amis" },
  { name: "Couple Christinot Kashita", seats: 2, category: "Famille du marié" },
  { name: "Isaac Kassamba et Sam Kasiya", seats: 2, category: "Amis" },
  { name: "Priscilla et Lys", seats: 2, category: "Amis" },
  { name: "Ydomack et Evel", seats: 2, category: "Amis" },
  { name: "Tino et Gamos", seats: 2, category: "Amis" },
  { name: "Alliance Bope et Franck", seats: 2, category: "Amis" },
  { name: "Alvine et Deborah Kalo", seats: 2, category: "Amis" },
  { name: "Marc Yembe et Gonse", seats: 2, category: "Amis" },
  { name: "Henri", seats: 1, category: "Amis" },
  { name: "M. Zach et David", seats: 2, category: "Amis" },

  // Onglet : Famille
  { name: "Couple Papa Naweji", seats: 2, category: "Famille du marié" },
  { name: "Couple Eddy Kashita", seats: 2, category: "Famille du marié" },
  { name: "Couple Dieudonné Koji", seats: 2, category: "Famille du marié" },
  { name: "Maman Cecile", seats: 1, category: "Famille du marié" },
  { name: "Couple Tshisola et Assy", seats: 2, category: "Famille du marié" },
  { name: "Couple Franck Tshimuna", seats: 2, category: "Famille du marié" },
  { name: "Couple Baudouin", seats: 2, category: "Famille du marié" },
  { name: "Couple Alain Katenga", seats: 2, category: "Famille du marié" },
  { name: "Deborah", seats: 2, category: "Famille du marié" },
  { name: "Couple André Mutenta", seats: 2, category: "Famille du marié" },
  { name: "Couple Joël Muzala", seats: 2, category: "Famille du marié" },
  { name: "Assy Muzala", seats: 1, category: "Famille du marié" },
  { name: "Couple David Mputu", seats: 2, category: "Famille du marié" },
  { name: "Couple Toyo", seats: 2, category: "Famille du marié" },
  { name: "Couple Mireille Kapenda", seats: 2, category: "Famille du marié" },
  { name: "Couple Venance Tabala", seats: 2, category: "Famille du marié" },
  { name: "Couple Modeste Mpinga", seats: 2, category: "Famille du marié" },
  { name: "Couple Cedrick Ngossa", seats: 2, category: "Famille du marié" },
  { name: "Couple Arianne", seats: 2, category: "Famille du marié" },
  { name: "Couple Oncle Auguy", seats: 2, category: "Famille du marié" },
  { name: "Couple Moïse et Christelle", seats: 2, category: "Famille du marié" },
  { name: "Couple Ronelle", seats: 2, category: "Famille du marié" },
  { name: "Couple Gath et Patrick", seats: 2, category: "Famille du marié" },
  { name: "Couple Kabezya", seats: 2, category: "Famille du marié" },
  { name: "Mathieu Banza", seats: 1, category: "Famille du marié" },
  { name: "Couple Docta Vincent", seats: 2, category: "Famille du marié" },
  { name: "Maman Masengo", seats: 1, category: "Famille du marié" },
  { name: "Novelie et Given", seats: 2, category: "Famille du marié" },
  { name: "Couple Gad et Bernice", seats: 2, category: "Famille du marié" },
  { name: "Couple Tshisola Kashita", seats: 2, category: "Famille du marié" },
  { name: "Couple Yannick Kalambay et Neema", seats: 2, category: "Famille du marié" },
  { name: "Couple Sem et Ben", seats: 2, category: "Famille du marié" },
  { name: "Couple Christine (voisine)", seats: 2, category: "Famille du marié" },
  { name: "Couple Oncle Kaumba", seats: 2, category: "Famille du marié" },
  { name: "Couple Bobo Kyezi", seats: 2, category: "Famille du marié" },
  { name: "Couple Yoze", seats: 2, category: "Famille du marié" },
  { name: "Couple Rachel Ndoji", seats: 2, category: "Famille du marié" },
  { name: "Couple Patrick Kakoma", seats: 2, category: "Famille du marié" },
  { name: "Couple Jule Toka", seats: 2, category: "Famille du marié" },
  { name: "Couple Solange", seats: 2, category: "Famille du marié" },

  // Onglet : Église
  { name: "Couple Baki Lumpungu et Chrispin Moke", seats: 2, category: "Église" },
  { name: "Couple Eben", seats: 2, category: "Église" },
  { name: "Couple Popol", seats: 2, category: "Église" },
  { name: "Couple Yakalu", seats: 2, category: "Église" },
  { name: "Couple Alidor Kisimba", seats: 2, category: "Église" },
  { name: "Couple Ancien Enock", seats: 2, category: "Église" },
  { name: "Couple Rodrigue Mogbeti", seats: 2, category: "Église" },
  { name: "Couple Rebeca Kamanda et Rebecca Lukonde", seats: 2, category: "Église" },
  { name: "Couple Merlin", seats: 2, category: "Église" },
  { name: "Couple Maman Momo", seats: 2, category: "Église" },
  { name: "Couple Coach David", seats: 2, category: "Église" },
];

export const INITIAL_LOCAL_GUESTS: LocalGuestSeed[] = RAW_GUESTS.map(
  (g, idx) => {
    const num = String(idx + 1).padStart(3, "0");
    return {
      id: `00000000-0000-4000-8000-000000000${num}`,
      full_name: g.name,
      couple_or_family_name: g.name.toLowerCase().includes("couple")
        ? g.name
        : null,
      country_code: "+243",
      whatsapp_number: `810000${num}`,
      whatsapp_e164: `+243810000${num}`,
      category_label: g.category,
      allocated_seats: g.seats,
      rsvp_status: "pending",
      whatsapp_consent: true,
      access_token: `we-tshisola-${num}`,
      checkin_code: `WE-CHK-TSH-${num}`,
    };
  }
);
