import React from "react";
import fs from "fs";
import path from "path";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Link,
  renderToBuffer,
} from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { WeddingEvent, WeddingSettings } from "@/types/database";
import { formatFrenchDate, formatTimeFr } from "@/lib/utils";

// Format A5 vertical : 419.53 pt x 595.28 pt — 1 seule page luxueuse, claire et lisible
const styles = StyleSheet.create({
  page: {
    backgroundColor: "#FAF3EB",
    padding: 12,
    fontFamily: "Helvetica",
    color: "#2A1219",
  },
  outerFrame: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: "#C59B43",
    padding: 4,
    backgroundColor: "#FFFDF9",
  },
  innerFrame: {
    flex: 1,
    borderWidth: 0.7,
    borderColor: "#8E303D",
    padding: 10,
    justifyContent: "space-between",
  },
  topSection: {
    alignItems: "center",
  },
  visualsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 4,
  },
  photoWrapper: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1.8,
    borderColor: "#C59B43",
    overflow: "hidden",
    backgroundColor: "#1C2F23",
    alignItems: "center",
    justifyContent: "center",
  },
  couplePhotoWrapper: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1.8,
    borderColor: "#8E303D",
    overflow: "hidden",
    backgroundColor: "#F7E3B5",
    alignItems: "center",
    justifyContent: "center",
  },
  couplePhoto: {
    width: 62,
    height: 62,
    objectFit: "cover",
  },
  eyebrow: {
    fontSize: 6.5,
    letterSpacing: 2.2,
    color: "#8E303D",
    textTransform: "uppercase",
    marginBottom: 1,
  },
  coupleNames: {
    fontSize: 21,
    fontFamily: "Times-BoldItalic",
    color: "#420D1C",
  },
  goldDivider: {
    width: 65,
    height: 1,
    backgroundColor: "#C59B43",
    marginVertical: 3,
  },
  slogan: {
    fontSize: 7.3,
    fontFamily: "Times-Italic",
    color: "#626B35",
  },
  recipientCard: {
    backgroundColor: "#420D1C",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  recipientLabel: {
    fontSize: 6,
    letterSpacing: 1.2,
    color: "#EBC1B7",
    textTransform: "uppercase",
  },
  recipientName: {
    fontSize: 10.5,
    fontFamily: "Times-Bold",
    color: "#F7E3B5",
    marginTop: 1,
  },
  seatsBadge: {
    backgroundColor: "#F7E3B5",
    color: "#420D1C",
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  messageBody: {
    fontSize: 7.3,
    lineHeight: 1.38,
    color: "#3A1C24",
    textAlign: "center",
    paddingHorizontal: 6,
    marginVertical: 3,
  },
  ceremoniesWrap: {
    gap: 4,
  },
  ceremonyBox: {
    borderWidth: 0.6,
    borderColor: "#EBC1B7",
    borderLeftWidth: 3,
    borderLeftColor: "#8E303D",
    backgroundColor: "#FFF9F5",
    borderRadius: 4,
    paddingVertical: 4.5,
    paddingHorizontal: 8,
  },
  ceremonyBoxGreen: {
    borderWidth: 0.6,
    borderColor: "#D6DEC3",
    borderLeftWidth: 3,
    borderLeftColor: "#626B35",
    backgroundColor: "#FAFBF6",
    borderRadius: 4,
    paddingVertical: 4.5,
    paddingHorizontal: 8,
  },
  ceremonyBoxGold: {
    borderWidth: 0.8,
    borderColor: "#C59B43",
    borderLeftWidth: 3,
    borderLeftColor: "#420D1C",
    backgroundColor: "#FDF5E6",
    borderRadius: 4,
    paddingVertical: 4.5,
    paddingHorizontal: 8,
  },
  ceremonyTitle: {
    fontSize: 8.3,
    fontFamily: "Times-Bold",
    color: "#420D1C",
  },
  ceremonyMeta: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: "#8E303D",
    marginTop: 1,
  },
  ceremonyPlace: {
    fontSize: 6.7,
    color: "#3F2A30",
    marginTop: 1,
  },
  dressCode: {
    fontSize: 6.3,
    fontFamily: "Helvetica-Bold",
    color: "#420D1C",
    marginTop: 1.5,
  },
  footer: {
    borderTopWidth: 0.8,
    borderTopColor: "#C59B43",
    paddingTop: 5,
    marginTop: 3,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  qrCol: {
    alignItems: "center",
    width: "26%",
  },
  qrImg: {
    width: 50,
    height: 50,
    marginBottom: 2,
  },
  qrLabel: {
    fontSize: 5.8,
    fontFamily: "Helvetica-Bold",
    color: "#420D1C",
    textAlign: "center",
  },
  centerCol: {
    width: "44%",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  centerTitle: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: "#420D1C",
    textAlign: "center",
    marginBottom: 2.5,
  },
  linkBtn: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: "#8E303D",
    textDecoration: "underline",
    textAlign: "center",
  },
  subHint: {
    fontSize: 5.8,
    color: "#626B35",
    marginTop: 2,
    textAlign: "center",
  },
});

function readLocalImageDataUri(relativeFile: string): string | null {
  try {
    const filePath = path.join(process.cwd(), "public", "images", "couple", relativeFile);
    if (fs.existsSync(filePath)) {
      const buf = fs.readFileSync(filePath);
      const ext = relativeFile.toLowerCase().endsWith(".png") ? "png" : "jpeg";
      return `data:image/${ext};base64,${buf.toString("base64")}`;
    }
  } catch {
    // Ignorer si indisponible
  }
  return null;
}

export interface GenerateInvitationPdfParams {
  settings: WeddingSettings;
  events: WeddingEvent[];
  guestName: string;
  coupleOrFamilyName?: string | null;
  allocatedSeats: number;
  personalUrl: string;
  checkinCode: string;
}

export async function generateInvitationPdfBuffer(
  params: GenerateInvitationPdfParams
): Promise<Buffer> {
  const [accessQrDataUrl, checkinQrDataUrl] = await Promise.all([
    QRCode.toDataURL(params.personalUrl, {
      width: 200,
      margin: 1,
      color: { dark: "#420D1C", light: "#FFFFFF" },
    }),
    QRCode.toDataURL(params.checkinCode, {
      width: 200,
      margin: 1,
      color: { dark: "#420D1C", light: "#FFFFFF" },
    }),
  ]);

  const initialDataUri = readLocalImageDataUri("initial-he-burgundy.png");
  const couplePhotoDataUri = readLocalImageDataUri("home-couple.jpg");
  const civilEvent = params.events.find((e) => e.event_type === "civil");
  const religiousEvent = params.events.find((e) => e.event_type === "religious");
  const eveningEvent = params.events.find((e) => e.event_type === "evening");

  const personalizedMessage = `Cher(e) ${params.guestName}, ${params.settings.invitation_message}`;

  const doc = (
    <Document
      title={`Invitation Officielle - ${params.guestName}`}
      author={params.settings.couple_display_name}
      subject="Invitation officielle de mariage — 3 cérémonies"
    >
      <Page size="A5" style={styles.page}>
        <View style={styles.outerFrame}>
          <View style={styles.innerFrame}>
            {/* En-tête avec uniquement la photo du couple + initiales HE transparentes */}
            <View style={styles.topSection}>
              {couplePhotoDataUri && (
                <View style={styles.couplePhotoWrapper}>
                  <Image
                    src={couplePhotoDataUri}
                    style={styles.couplePhoto}
                  />
                </View>
              )}
              {initialDataUri && (
                <Image
                  src={initialDataUri}
                  style={{ height: 26, width: "auto", marginVertical: 2 }}
                />
              )}
              <Text style={styles.eyebrow}>Invitation Officielle</Text>
              <Text style={styles.coupleNames}>
                {params.settings.groom_first_name} &amp;{" "}
                {params.settings.bride_first_name}
              </Text>
              <View style={styles.goldDivider} />
              <Text style={styles.slogan}>« {params.settings.slogan} »</Text>
            </View>

            {/* Destinataire */}
            <View style={styles.recipientCard}>
              <View>
                <Text style={styles.recipientLabel}>À l&apos;attention de</Text>
                <Text style={styles.recipientName}>{params.guestName}</Text>
              </View>
              <Text style={styles.seatsBadge}>
                {params.allocatedSeats}{" "}
                {params.allocatedSeats > 1 ? "PLACES" : "PLACE"}
              </Text>
            </View>

            {/* Message personnalisé nominatif pour le couple */}
            <Text style={styles.messageBody}>{personalizedMessage}</Text>

            {/* Programme des 3 cérémonies */}
            <View style={styles.ceremoniesWrap}>
              {civilEvent && (
                <View style={styles.ceremonyBox}>
                  <Text style={styles.ceremonyTitle}>1. {civilEvent.title}</Text>
                  <Text style={styles.ceremonyMeta}>
                    {formatFrenchDate(civilEvent.event_date)} •{" "}
                    {formatTimeFr(civilEvent.start_time)}
                  </Text>
                  <Text style={styles.ceremonyPlace}>
                    {civilEvent.venue_name} — {civilEvent.address}
                  </Text>
                </View>
              )}

              {religiousEvent && (
                <View style={styles.ceremonyBoxGreen}>
                  <Text style={styles.ceremonyTitle}>
                    2. {religiousEvent.title}
                  </Text>
                  <Text style={styles.ceremonyMeta}>
                    {formatFrenchDate(religiousEvent.event_date)} •{" "}
                    {formatTimeFr(religiousEvent.start_time)}
                  </Text>
                  <Text style={styles.ceremonyPlace}>
                    {religiousEvent.venue_name} — {religiousEvent.address}
                  </Text>
                </View>
              )}

              {eveningEvent && (
                <View style={styles.ceremonyBoxGold}>
                  <Text style={styles.ceremonyTitle}>3. {eveningEvent.title}</Text>
                  <Text style={styles.ceremonyMeta}>
                    {formatFrenchDate(eveningEvent.event_date)} • À partir de{" "}
                    {formatTimeFr(eveningEvent.start_time)}
                  </Text>
                  <Text style={styles.ceremonyPlace}>
                    {eveningEvent.venue_name} — {eveningEvent.address}
                  </Text>
                  <Text style={styles.dressCode}>
                    Tenue :{" "}
                    {eveningEvent.dress_code || params.settings.dress_code_evening}
                  </Text>
                </View>
              )}
            </View>

            {/* QR Codes & Lien */}
            <View style={styles.footer}>
              <View style={styles.qrCol}>
                <Image src={accessQrDataUrl} style={styles.qrImg} />
                <Text style={styles.qrLabel}>ACCÈS SITE &amp; RSVP</Text>
              </View>

              <View style={styles.centerCol}>
                <Text style={styles.centerTitle}>
                  Confirmez votre présence en ligne :
                </Text>
                <Link src={params.personalUrl} style={styles.linkBtn}>
                  Ouvrir mon espace invité
                </Link>
                <Text style={styles.subHint}>
                  Confirmation de présence uniquement pour le mariage civil
                </Text>
              </View>

              <View style={styles.qrCol}>
                <Image src={checkinQrDataUrl} style={styles.qrImg} />
                <Text style={styles.qrLabel}>CONTRÔLE ENTRÉE</Text>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );

  const buffer = await renderToBuffer(doc);
  return Buffer.from(buffer);
}
