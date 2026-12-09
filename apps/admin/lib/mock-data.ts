import {
  AdminSession,
  CampusVerificationRequest,
  EscrowSettlementRequest,
  FeaturedSlotItem,
  RevenueStreamItem,
  SponsorPartnerItem,
} from "./types";

export const DEMO_ADMIN: AdminSession = {
  name: "Tim Operasional PT. CampusTix",
  email: "ops@campustix.id",
  role: "Super Admin & Finance",
};

export const MONTHLY_OPEX_BUDGET = 4_250_000;

export const INITIAL_REVENUE_STREAMS: RevenueStreamItem[] = [
  {
    id: "rev-platform",
    label: "1. Platform Fee (Transaksi Tiket)",
    unitRule: "Rp2.000 / tiket berbayar",
    actualMonthly: 4_380_000,
    targetMonthly: 5_000_000,
  },
  {
    id: "rev-listing",
    label: "2. Listing Fee (EO Umum)",
    unitRule: "Rp150.000 / event umum",
    actualMonthly: 600_000,
    targetMonthly: 750_000,
  },
  {
    id: "rev-featured",
    label: "3. Featured Event & Paid Promote",
    unitRule: "Rp250.000 / event",
    actualMonthly: 1_000_000,
    targetMonthly: 1_000_000,
  },
  {
    id: "rev-premium",
    label: "4. Paket Premium Penyelenggara",
    unitRule: "Rp250.000 / event",
    actualMonthly: 750_000,
    targetMonthly: 750_000,
  },
  {
    id: "rev-sponsor",
    label: "5. Official Sponsor & Ad Partnership",
    unitRule: "Kontrak bulanan partner B2C",
    actualMonthly: 750_000,
    targetMonthly: 750_000,
  },
];

export const INITIAL_VERIFICATIONS: CampusVerificationRequest[] = [
  {
    id: "ver-1",
    organizationName: "UKM Kewirausahaan UMS",
    campusName: "Universitas Muhammadiyah Surakarta",
    picName: "Fajar Ramadhan",
    email: "ukmkwu@ums.ac.id",
    whatsapp: "085722910033",
    documentName: "SK_UKM_KWU_UMS_2026.pdf",
    documentNumber: "118/SK-UKM/UMS/XII/2026",
    submittedAt: "07 Des 2026, 09:20 WIB",
    status: "Menunggu",
  },
  {
    id: "ver-2",
    organizationName: "HMP Desain Komunikasi Visual ISI",
    campusName: "Institut Seni Indonesia Surakarta",
    picName: "Larasati Putri",
    email: "hmpdkv@isi-ska.ac.id",
    whatsapp: "081390887711",
    documentName: "Surat_Tugas_Pameran_DKV.pdf",
    documentNumber: "029/ST-HMP/ISI/XII/2026",
    submittedAt: "06 Des 2026, 16:45 WIB",
    status: "Menunggu",
  },
  {
    id: "ver-3",
    organizationName: "BEM Universitas Sebelas Maret",
    campusName: "Universitas Sebelas Maret (UNS)",
    picName: "Raka Mahendra",
    email: "panitia@bem.uns.ac.id",
    whatsapp: "081229901122",
    documentName: "SK_Kepanitiaan_BEM_UNS_2026.pdf",
    documentNumber: "042/SK-BEM/UNS/XI/2026",
    submittedAt: "01 Des 2026, 10:05 WIB",
    status: "Disetujui",
    reviewNote: "SK BEM valid & cocok dengan rekening resmi organisasi.",
  },
  {
    id: "ver-4",
    organizationName: "Solo Indie Creative Collective",
    campusName: "Komunitas Umum Surakarta",
    picName: "Aditya Pratama",
    email: "team@soloindie.id",
    whatsapp: "081904451234",
    documentName: "Proposal_Event_Komunitas.pdf",
    documentNumber: "-",
    submittedAt: "03 Des 2026, 13:12 WIB",
    status: "Ditolak (EO Umum)",
    reviewNote: "Bukan organisasi intra kampus/sekolah — dialihkan ke skema EO Umum (Rp150.000).",
  },
];

export const INITIAL_ESCROW_SETTLEMENTS: EscrowSettlementRequest[] = [
  {
    id: "esc-1",
    organizerName: "BEM Universitas Sebelas Maret",
    eventTitle: "Solo Campus Fest 2026: Sound of Bengawan",
    ticketsSold: 446,
    grossEscrow: 32_410_000,
    platformFeeCut: 892_000,
    netPayout: 31_518_000,
    bankName: "Bank BSI (Rekening Kepanitiaan)",
    accountNumber: "7182930451",
    accountHolder: "PANITIA SOLO CAMPUS FEST",
    requestedAt: "06 Des 2026",
    status: "Menunggu Rekonsiliasi",
  },
  {
    id: "esc-2",
    organizerName: "HMP Informatika UMS",
    eventTitle: "Build Your First AI Startup in 1 Day",
    ticketsSold: 193,
    grossEscrow: 7_780_000,
    platformFeeCut: 386_000,
    netPayout: 7_394_000,
    bankName: "Bank Jateng Syariah",
    accountNumber: "5023-01-009812-3",
    accountHolder: "HMP INFORMATIKA UMS",
    requestedAt: "07 Des 2026",
    status: "Terrekonsiliasi",
  },
  {
    id: "esc-3",
    organizerName: "Forum OSIS & Alumni SMAN 1 Solo",
    eventTitle: "Grand Tryout UTBK-SNBT 2027 Solo Raya",
    ticketsSold: 439,
    grossEscrow: 13_935_000,
    platformFeeCut: 878_000,
    netPayout: 13_057_000,
    bankName: "Bank Mandiri",
    accountNumber: "138-00-2219084-2",
    accountHolder: "FORUM ALUMNI SMAN 1 SOLO",
    requestedAt: "02 Des 2026",
    status: "Selesai Ditransfer",
  },
];

export const INITIAL_FEATURED_SLOTS: FeaturedSlotItem[] = [
  {
    id: "fs-1",
    eventTitle: "Solo Campus Fest 2026: Sound of Bengawan",
    organizerName: "BEM Universitas Sebelas Maret",
    packageFee: 250_000,
    periodLabel: "01 – 19 Des 2026",
    activeOnB2C: true,
  },
  {
    id: "fs-2",
    eventTitle: "Build Your First AI Startup in 1 Day",
    organizerName: "HMP Informatika UMS",
    packageFee: 250_000,
    periodLabel: "03 – 14 Des 2026",
    activeOnB2C: true,
  },
  {
    id: "fs-3",
    eventTitle: "Grand Tryout UTBK-SNBT 2027 Solo Raya",
    organizerName: "Forum OSIS & Alumni SMAN 1 Solo",
    packageFee: 250_000,
    periodLabel: "05 – 20 Des 2026",
    activeOnB2C: true,
  },
  {
    id: "fs-4",
    eventTitle: "Bengawan Color Fun Run 5K",
    organizerName: "UKM Olahraga & BEM Solo Raya",
    packageFee: 250_000,
    periodLabel: "10 – 27 Des 2026",
    activeOnB2C: false,
  },
];

export const INITIAL_SPONSORS: SponsorPartnerItem[] = [
  {
    id: "sp-1",
    brandName: "Bank Jateng Syariah Solo",
    tagline: "Mitra pembayaran QRIS & program cashback transaksi mahasiswa se-Solo Raya.",
    placement: "Footer B2C Official Partner",
    monthlyFee: 750_000,
    active: true,
  },
];
