import { Need, NeedChatMessage, Comment, NeedMedia } from "@/types/need";
import { needsApiService } from "./apiClient";

const STORAGE_NEEDS = "kiloneed_needs_feed";
const STORAGE_BOOKMARKS = "kiloneed_bookmarks";
const STORAGE_NOTIFICATIONS = "kiloneed_notifications";
const STORAGE_BLOCKED = "kiloneed_blocked_authors";
const STORAGE_REPOSTS = "kiloneed_reposts";
const STORAGE_REPORTS = "kiloneed_reports";

export const USER_INDUSTRY = "Electronics";
export const USER_GEOFENCE_RADIUS_KM = 50;
export const USER_CURRENT_LOCATION = "Ikeja, Lagos";

export const USER_CONNECTIONS = [
  "Adaeze Okafor",
  "Emeka Nwosu",
  "Halima Sani",
  "Bola Tinubu Jr",
  "Kemi Adeosun",
  "David Okonkwo",
  "Sarah Chen",
  "Mike Johnson",
];

export const USER_GROUPS = [
  "Lagos Electronics Traders",
  "Bulk Importers Network",
  "Tech Sellers Hub",
];

const now = Date.now();
const hourMs = 3600 * 1000;

const initialSeedNeeds: Need[] = [
  {
    id: 1,
    author: "Adaeze Okafor",
    avatar: "AO",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    location: "Computer Village, Ikeja",
    distanceKm: 3.5,
    radius: "5km",
    title: "Urgent need for 50 pieces MacBook 96W USB-C Adapters",
    text: "Urgent need for 50 pieces of Original MacBook 96W USB-C Power Adapters. Wholesale lot needed for corporate client delivery on Friday. Budget ₦1.8M–₦2.2M.",
    media: [
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop&q=80",
        alt: "Original MacBook USB-C Power Adapters boxed in warehouse",
      },
      {
        type: "document",
        url: "#",
        name: "Delivery_Tender_Specs.pdf",
        size: "1.2 MB",
      },
    ],
    categories: ["Electronics", "Services"],
    privacy: "connections",
    createdAt: now - 18 * hourMs, // 18 hours ago (oldest)
    postedAt: "18h ago",
    expiresAt: now + 6 * hourMs, // Expires in 6 hours (total 24h default)
    expiresInText: "6 hours left",
    analytics: {
      clicks: 42,
      responses: 5,
      mentions: 3,
    },
    saves: 8,
    shares: 4,
    reposts: 2,
    recos: 7,
    comments: [
      { id: 1, author: "Emeka Nwosu", text: "I have 30 units in stock right now at Computer Village. Let's talk.", time: "16h ago" },
      { id: 2, author: "TechSupply NG", text: "Can supply the remaining 20 units by tomorrow noon.", time: "14h ago" },
    ],
    chats: [
      { id: "c1", sender: "You", text: "Hi Adaeze, I saw your need for MacBook adapters. Are you looking for OEM or original sealed?", time: "17h ago", isMine: true },
      { id: "c2", sender: "Adaeze Okafor", text: "Hi! Original sealed only please, it's for an enterprise deployment.", time: "16h 30m ago", isMine: false },
    ],
  },
  {
    id: 2,
    author: "Emeka Nwosu",
    avatar: "EN",
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    location: "Alaba Int'l Market, Lagos",
    distanceKm: 18.2,
    radius: "20km",
    title: "Need Certified Fiber Optic Technician for LAN & Rack Wiring",
    text: "Seeking a certified fiber optic cable technician for warehouse LAN installation and 42U server rack patch panel termination in Alaba. Must have fusion splicer and OTDR testing kit.",
    media: [
      {
        type: "document",
        url: "#",
        name: "Warehouse_Cabling_Blueprint.pdf",
        size: "3.4 MB",
      },
    ],
    categories: ["Electronics", "Services"],
    privacy: "public",
    createdAt: now - 14 * hourMs, // 14 hours ago
    postedAt: "14h ago",
    expiresAt: now + 10 * hourMs,
    expiresInText: "10 hours left",
    analytics: {
      clicks: 67,
      responses: 9,
      mentions: 6,
    },
    saves: 14,
    shares: 8,
    reposts: 5,
    recos: 12,
    comments: [
      { id: 1, author: "Chinedu Okoro", text: "Licensed fiber tech here with Fujikura 90S splicer. Ready to mobilize.", time: "12h ago" },
    ],
    chats: [],
  },
  {
    id: 3,
    author: "Halima Sani",
    avatar: "HS",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    location: "Victoria Island, Lagos",
    distanceKm: 15.0,
    radius: "25km",
    title: "Looking for 15 units Samsung 4K Smart Signage Displays (55\")",
    text: "Looking to purchase 15 units of Samsung 4K Smart Commercial Signage Displays (55 inch QM55B or similar). Must come with official Samsung Nigeria manufacturer warranty & invoice.",
    media: [
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=600&auto=format&fit=crop&q=80",
        alt: "Samsung 4K commercial smart signage monitor display",
      },
    ],
    categories: ["Electronics"],
    privacy: "groups",
    createdAt: now - 10 * hourMs, // 10 hours ago
    postedAt: "10h ago",
    expiresAt: now + 14 * hourMs,
    expiresInText: "14 hours left",
    analytics: {
      clicks: 81,
      responses: 11,
      mentions: 5,
    },
    saves: 19,
    shares: 6,
    reposts: 4,
    recos: 16,
    comments: [],
    chats: [],
  },
  {
    id: 4,
    author: "Tunde Bakare",
    avatar: "TB",
    avatarUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    location: "Yaba Tech Zone, Lagos",
    distanceKm: 8.4,
    radius: "10km",
    title: "Urgent replacement motherboard for Dell PowerEdge R740",
    text: "Need urgent replacement motherboard for Dell PowerEdge R740 server. Tested and working with return guarantee. Server down at tech hub, urgent dispatch needed.",
    media: [
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80",
        alt: "Dell PowerEdge server motherboard and memory bus slots",
      },
      {
        type: "document",
        url: "#",
        name: "Dell_R740_Motherboard_PartNumber.pdf",
        size: "450 KB",
      },
    ],
    categories: ["Electronics"],
    privacy: "public",
    createdAt: now - 7 * hourMs, // 7 hours ago
    postedAt: "7h ago",
    expiresAt: now + 17 * hourMs,
    expiresInText: "17 hours left",
    analytics: {
      clicks: 34,
      responses: 4,
      mentions: 2,
    },
    saves: 6,
    shares: 3,
    reposts: 1,
    recos: 5,
    comments: [
      { id: 1, author: "ServerKing Nigeria", text: "We have pulled boards from working R740. 30-day warranty. Calling you now.", time: "5h ago" },
    ],
    chats: [],
  },
  {
    id: 5,
    author: "Adebayo Ogunlesi",
    avatar: "AO",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    location: "Maryland, Lagos",
    distanceKm: 5.1,
    radius: "10km",
    title: "Need Solar Inverter & Battery Technician for 10kVA Hybrid Setup",
    text: "I need an experienced solar engineer for commercial 10kVA hybrid solar inverter installation and lithium battery balancing (48V 300Ah). Must be available this Saturday.",
    media: [
      {
        type: "video",
        url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        name: "Inverter_Site_Walkthrough.mp4",
        size: "4.8 MB",
      },
    ],
    categories: ["Electronics", "Services"],
    privacy: "public",
    createdAt: now - 5 * hourMs, // 5 hours ago
    postedAt: "5h ago",
    expiresAt: now + 19 * hourMs,
    expiresInText: "19 hours left",
    analytics: {
      clicks: 53,
      responses: 7,
      mentions: 4,
    },
    saves: 11,
    shares: 5,
    reposts: 3,
    recos: 9,
    comments: [
      { id: 1, author: "SolarCraft Hub", text: "Registered renewable energy contractor in Ikeja. DM sent.", time: "4h ago" },
    ],
    chats: [],
  },
  {
    id: 6,
    author: "Kemi Adeosun",
    avatar: "KA",
    avatarUrl: "https://images.unsplash.com/photo-1548142813-c348350df52b?w=150&auto=format&fit=crop&q=80",
    location: "Lekki Phase 1, Lagos",
    distanceKm: 21.6,
    radius: "25km",
    title: "Wholesale Supplier for 8K HDMI 2.1 Braided Cables (100+ units)",
    text: "Looking for wholesale supplier of high-speed certified HDMI 2.1 8K braided cables (1.5m and 3m lengths). Need 100+ units for retail tech store in Lekki.",
    media: [
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80",
        alt: "Gold-plated 8K HDMI 2.1 braided high speed cables",
      },
    ],
    categories: ["Electronics"],
    privacy: "connections",
    createdAt: now - 3 * hourMs, // 3 hours ago
    postedAt: "3h ago",
    expiresAt: now + 21 * hourMs,
    expiresInText: "21 hours left",
    analytics: {
      clicks: 29,
      responses: 3,
      mentions: 2,
    },
    saves: 7,
    shares: 2,
    reposts: 2,
    recos: 4,
    comments: [],
    chats: [],
  },
  {
    id: 7,
    author: "David Okonkwo",
    avatar: "DO",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    location: "Oshodi, Lagos",
    distanceKm: 11.3,
    radius: "15km",
    title: "Need 30 units 1500VA Line-Interactive UPS for workstation pods",
    text: "Need 30 units of APC or Eaton 1500VA Line-Interactive UPS with AVR for new workstation pods. Required within 48 hours with delivery to Oshodi facility.",
    media: [],
    categories: ["Electronics"],
    privacy: "public",
    createdAt: now - 1 * hourMs, // 1 hour ago
    postedAt: "1h ago",
    expiresAt: now + 23 * hourMs,
    expiresInText: "23 hours left",
    analytics: {
      clicks: 18,
      responses: 2,
      mentions: 1,
    },
    saves: 3,
    shares: 1,
    reposts: 1,
    recos: 2,
    comments: [],
    chats: [],
  },
  {
    id: 8,
    author: "Sarah Chen",
    avatar: "SC",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    location: "Ikeja GRA, Lagos",
    distanceKm: 2.1,
    radius: "5km",
    title: "Industrial Drone Circuit Board Diagnostic & SMD Micro-Soldering",
    text: "Looking for an electronics repair engineer skilled in SMD micro-soldering and thermal camera diagnostic to inspect a batch of 8 industrial drone flight controller boards.",
    media: [
      {
        type: "image",
        url: "https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?w=600&auto=format&fit=crop&q=80",
        alt: "Industrial drone circuit board inspection under stereomicroscope",
      },
    ],
    categories: ["Electronics", "Jobs"],
    privacy: "public",
    createdAt: now - 15 * 60 * 1000, // 15 mins ago (Newest!)
    postedAt: "15m ago",
    expiresAt: now + 23.75 * hourMs,
    expiresInText: "24 hours left",
    analytics: {
      clicks: 12,
      responses: 2,
      mentions: 1,
    },
    saves: 4,
    shares: 2,
    reposts: 1,
    recos: 3,
    comments: [
      { id: 1, author: "ChipLab Tech", text: "We have JBC micro-soldering stations and Flir thermal camera at Ikeja. Bring them in today.", time: "5m ago" },
    ],
    chats: [],
  },
  // ── Extra Need: OUTSIDE 50KM GEOFENCE (for demonstration of geofence filter)
  {
    id: 99,
    author: "Yusuf Abdullahi",
    avatar: "YA",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    location: "Dugbe, Ibadan",
    distanceKm: 125, // Outside 50km geofence!
    radius: "150km",
    title: "Looking for Laptop screens in Ibadan",
    text: "Wholesale supplier needed for 15.6 FHD laptop replacement screens in Ibadan.",
    media: [],
    categories: ["Electronics"],
    privacy: "public",
    createdAt: now - 20 * hourMs,
    postedAt: "20h ago",
    expiresAt: now + 4 * hourMs,
    analytics: { clicks: 10, responses: 1, mentions: 0 },
    saves: 1,
    shares: 0,
    reposts: 0,
    recos: 1,
    comments: [],
  },
  // ── Extra Need: EXPIRED (for demonstration of non-expired filter)
  {
    id: 98,
    author: "Segun Alade",
    avatar: "SA",
    avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    location: "Ikeja, Lagos",
    distanceKm: 4.0,
    radius: "5km",
    title: "Expired test need - Sold already",
    text: "This need has expired and should not show up in the active feed.",
    media: [],
    categories: ["Electronics"],
    privacy: "public",
    createdAt: now - 36 * hourMs,
    postedAt: "1d ago",
    expiresAt: now - 2 * hourMs, // Expired 2 hours ago!
    analytics: { clicks: 5, responses: 0, mentions: 0 },
    saves: 0,
    shares: 0,
    reposts: 0,
    recos: 0,
    comments: [],
  },
];

export const needsStore = {
  getRawNeeds(): Need[] {
    const raw = localStorage.getItem(STORAGE_NEEDS);
    if (!raw) {
      localStorage.setItem(STORAGE_NEEDS, JSON.stringify(initialSeedNeeds));
      return initialSeedNeeds;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return initialSeedNeeds;
    }
  },

  saveRawNeeds(needs: Need[]): void {
    localStorage.setItem(STORAGE_NEEDS, JSON.stringify(needs));
  },

  async syncWithBackend(): Promise<Need[]> {
    try {
      const res = await needsApiService.getFeed({ pageSize: 100, sort: "oldest" });
      if (res && res.needs && res.needs.length > 0) {
        this.saveRawNeeds(res.needs);
        return res.needs;
      }
    } catch {
      // Backend not reached or offline; fallback cleanly
    }
    return this.getRawNeeds();
  },

  getBlockedAuthors(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_BLOCKED);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  blockAuthor(author: string): void {
    const blocked = this.getBlockedAuthors();
    if (!blocked.includes(author)) {
      blocked.push(author);
      localStorage.setItem(STORAGE_BLOCKED, JSON.stringify(blocked));
    }
  },

  unblockAuthor(author: string): void {
    const blocked = this.getBlockedAuthors().filter((a) => a !== author);
    localStorage.setItem(STORAGE_BLOCKED, JSON.stringify(blocked));
  },

  /**
   * Filters and returns needs according to all user requirements:
   * 1. within user's industry (or selected category)
   * 2. from profiles within user's geofence (i.e 50km radius)
   * 3. not expired (expiresAt > now)
   * 4. Public, or from connections, or from groups user belongs to (or authored by user)
   * 5. Not from blocked authors
   * 6. Search keyword matching title, description, or image alt
   * 7. ORDERED FROM OLDEST TO NEWEST (top to bottom, i.e newest needs are at the bottom)
   */
  getNeeds(options?: {
    searchQuery?: string;
    category?: string; // "all" or specific category
    industryCategory?: string; // backward compat
    type?: string; // "all" | "public" | "connections" | "groups" | "urgent" | "media"
    maxDistanceKm?: number; // distance in km or 9999 for all
    ignoreGeofence?: boolean;
    ignoreIndustry?: boolean;
    page?: number;
    pageSize?: number;
  }): { needs: Need[]; totalCount: number; hasMore: boolean } {
    const all = this.getRawNeeds();
    const blocked = this.getBlockedAuthors();
    const currentTime = Date.now();
    const currentUserName = localStorage.getItem("kiloneed_user_name") || "John Doe";
    const selectedCategory = options?.category ?? options?.industryCategory ?? "all";
    const selectedType = options?.type || "all";
    const maxDist = options?.maxDistanceKm ?? USER_GEOFENCE_RADIUS_KM;
    const search = options?.searchQuery?.trim().toLowerCase() || "";

    const filtered = all.filter((need) => {
      // 1. Exclude blocked authors
      if (blocked.includes(need.author)) return false;

      // 2. Exclude expired needs
      if (need.expiresAt && need.expiresAt <= currentTime) return false;

      // 3. Distance / Geofence check
      if (!options?.ignoreGeofence && maxDist < 9999) {
        if (need.distanceKm > maxDist && need.author !== currentUserName) {
          return false;
        }
      }

      // 4. Category check (All vs specific category)
      if (!options?.ignoreIndustry && selectedCategory && selectedCategory !== "all") {
        const matchesCategory = need.categories.some(
          (cat) => cat.toLowerCase() === selectedCategory.toLowerCase()
        );
        if (!matchesCategory && need.author !== currentUserName) {
          return false;
        }
      }

      // 5. Type filter (all, public, connections, groups, urgent, media)
      if (selectedType && selectedType !== "all") {
        if (selectedType === "public") {
          if (need.privacy !== "public") return false;
        } else if (selectedType === "connections") {
          if (need.privacy !== "connections" && !USER_CONNECTIONS.includes(need.author)) {
            return false;
          }
        } else if (selectedType === "groups") {
          if (need.privacy !== "groups") return false;
        } else if (selectedType === "urgent") {
          const isUrgent =
            (need.title && /urgent/i.test(need.title)) ||
            /urgent/i.test(need.text) ||
            need.categories.some((c) => /urgent/i.test(c));
          if (!isUrgent) return false;
        } else if (selectedType === "media") {
          if (!need.media || need.media.length === 0) return false;
        }
      }

      // 5. Privacy check:
      // Public, or from connections, or from groups user belongs to, or authored by current user
      if (need.author !== currentUserName) {
        if (need.privacy === "only_me") return false;
        if (need.privacy === "connections" && !USER_CONNECTIONS.includes(need.author)) {
          return false;
        }
        if (need.privacy === "groups") {
          // If need requires groups, check if user belongs to groups
          const inGroup = USER_GROUPS.length > 0;
          if (!inGroup) return false;
        }
      }

      // 6. Search keyword matching (title, description/text, or image alt, category)
      if (search) {
        const inTitle = (need.title || "").toLowerCase().includes(search);
        const inText = need.text.toLowerCase().includes(search);
        const inAuthor = need.author.toLowerCase().includes(search);
        const inCategory = need.categories.some((c) => c.toLowerCase().includes(search));
        const inImageAlt = need.media.some(
          (m) => m.alt && m.alt.toLowerCase().includes(search)
        );

        if (!inTitle && !inText && !inAuthor && !inCategory && !inImageAlt) {
          return false;
        }
      }

      return true;
    });

    // 7. ORDER FROM OLDEST TO NEWEST (top to bottom, newest at the bottom)
    filtered.sort((a, b) => a.createdAt - b.createdAt);

    const pageSize = options?.pageSize || 4;
    const page = options?.page || 1;
    const paginated = filtered.slice(0, page * pageSize);

    return {
      needs: paginated,
      totalCount: filtered.length,
      hasMore: paginated.length < filtered.length,
    };
  },

  addNeed(needData: {
    text: string;
    title?: string;
    media: NeedMedia[];
    categories: string[];
    privacy: "public" | "connections" | "groups" | "only_me";
    expiresInHours?: number; // default 24
  }): Need {
    const raw = this.getRawNeeds();
    const currentUserName = localStorage.getItem("kiloneed_user_name") || "John Doe";
    const userAvatar = localStorage.getItem("kiloneed_avatar") || "";
    const initials =
      currentUserName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "JD";

    const hours = needData.expiresInHours || 24; // DEFAULT 24 HOURS
    const createdAt = Date.now();
    const expiresAt = createdAt + hours * 3600 * 1000;

    const newNeed: Need = {
      id: Date.now(),
      author: currentUserName,
      avatar: initials,
      avatarUrl: userAvatar || undefined,
      location: USER_CURRENT_LOCATION,
      distanceKm: 0,
      radius: "Within your location",
      title: needData.title || needData.text.slice(0, 50) + "...",
      text: needData.text,
      media: needData.media,
      categories: needData.categories.length > 0 ? needData.categories : [USER_INDUSTRY],
      privacy: needData.privacy,
      createdAt,
      postedAt: "Just now",
      expiresAt,
      expiresInText: `${hours} hours left`,
      analytics: {
        clicks: 0,
        responses: 0,
        mentions: 0,
      },
      saves: 0,
      shares: 0,
      reposts: 0,
      recos: 0,
      comments: [],
      chats: [],
    };

    raw.push(newNeed);
    this.saveRawNeeds(raw);

    // Sync to Laravel Backend API in background
    needsApiService.createNeed({
      title: newNeed.title,
      text: newNeed.text,
      categories: newNeed.categories,
      privacy: newNeed.privacy,
      expires_in_hours: hours,
      media: newNeed.media,
      location: newNeed.location,
      radius: newNeed.radius,
    }).catch(() => {});

    return newNeed;
  },

  incrementClick(needId: number | string): void {
    const all = this.getRawNeeds();
    const target = all.find((n) => n.id === needId);
    if (target) {
      target.analytics.clicks = (target.analytics.clicks || 0) + 1;
      this.saveRawNeeds(all);
      needsApiService.incrementClick(needId).catch(() => {});
    }
  },

  addResponse(needId: number | string, messageText: string): NeedChatMessage {
    const all = this.getRawNeeds();
    const target = all.find((n) => n.id === needId);
    const currentUserName = localStorage.getItem("kiloneed_user_name") || "John Doe";
    const newMsg: NeedChatMessage = {
      id: "msg_" + Date.now(),
      sender: currentUserName,
      text: messageText,
      time: "Just now",
      isMine: true,
    };

    if (target) {
      if (!target.chats) target.chats = [];
      target.chats.push(newMsg);
      target.analytics.responses = (target.analytics.responses || 0) + 1;
      this.saveRawNeeds(all);
      needsApiService.sendChat(needId, messageText).catch(() => {});
    }

    return newMsg;
  },

  addComment(needId: number | string, text: string): Comment {
    const all = this.getRawNeeds();
    const target = all.find((n) => n.id === needId);
    const currentUserName = localStorage.getItem("kiloneed_user_name") || "John Doe";
    const newComment: Comment = {
      id: Date.now(),
      author: currentUserName,
      text,
      time: "Just now",
    };

    if (target) {
      if (!target.comments) target.comments = [];
      target.comments.push(newComment);
      target.analytics.responses = (target.analytics.responses || 0) + 1;
      this.saveRawNeeds(all);
      needsApiService.addComment(needId, text).catch(() => {});
    }

    return newComment;
  },

  mentionPeers(
    needId: number | string,
    selectedPeers: string[],
    needSnippet: string
  ): void {
    const all = this.getRawNeeds();
    const target = all.find((n) => n.id === needId);
    if (target) {
      target.analytics.mentions = (target.analytics.mentions || 0) + selectedPeers.length;
      this.saveRawNeeds(all);
    }

    // Trigger notification to each selected user into kiloneed_notifications
    const currentUserName = localStorage.getItem("kiloneed_user_name") || "John Doe";
    try {
      const rawNotifs = localStorage.getItem(STORAGE_NOTIFICATIONS);
      const notifs = rawNotifs ? JSON.parse(rawNotifs) : [];

      selectedPeers.forEach((peer) => {
        notifs.unshift({
          id: "notif_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
          type: "mention",
          title: `${currentUserName} mentioned you to attend to a need`,
          description: `Regarding: "${needSnippet.slice(0, 60)}..."`,
          detail: `You were recommended by ${currentUserName} to attend to this need within your industry. Click to view need details and respond.`,
          from: currentUserName,
          time: "Just now",
          read: false,
          needId,
        });
      });

      localStorage.setItem(STORAGE_NOTIFICATIONS, JSON.stringify(notifs));
    } catch {
      // ignore
    }

    needsApiService.mentionPeers(needId, selectedPeers, needSnippet).catch(() => {});
  },

  toggleBookmark(need: Need): boolean {
    const all = this.getRawNeeds();
    const target = all.find((n) => n.id === need.id);
    let bookmarked = false;

    try {
      const raw = localStorage.getItem(STORAGE_BOOKMARKS);
      let bookmarks: any[] = raw ? JSON.parse(raw) : [];

      const existsIdx = bookmarks.findIndex((b) => String(b.id) === String(need.id));
      if (existsIdx >= 0) {
        bookmarks.splice(existsIdx, 1);
        bookmarked = false;
        if (target) target.saves = Math.max(0, (target.saves || 1) - 1);
      } else {
        bookmarks.unshift({
          id: String(need.id),
          type: "need",
          title: need.title || need.text.slice(0, 50),
          description: need.text,
          author: need.author,
          location: need.location,
          savedAt: "Just now",
          expiresAt: need.expiresInText || "Within 24h",
        });
        bookmarked = true;
        if (target) target.saves = (target.saves || 0) + 1;
      }

      localStorage.setItem(STORAGE_BOOKMARKS, JSON.stringify(bookmarks));
      this.saveRawNeeds(all);
    } catch {
      // ignore
    }

    needsApiService.toggleBookmark(need.id).catch(() => {});

    return bookmarked;
  },

  repostNeed(need: Need): void {
    const all = this.getRawNeeds();
    const target = all.find((n) => n.id === need.id);
    if (target) {
      target.reposts = (target.reposts || 0) + 1;
      this.saveRawNeeds(all);
    }

    try {
      const raw = localStorage.getItem(STORAGE_REPOSTS);
      const reposts = raw ? JSON.parse(raw) : [];
      reposts.unshift({
        needId: need.id,
        repostedAt: Date.now(),
        author: need.author,
        text: need.text,
      });
      localStorage.setItem(STORAGE_REPOSTS, JSON.stringify(reposts));
    } catch {
      // ignore
    }

    needsApiService.repostNeed(need.id).catch(() => {});
  },

  reportNeed(needId: number | string, reason: string, details?: string): void {
    try {
      const raw = localStorage.getItem(STORAGE_REPORTS);
      const reports = raw ? JSON.parse(raw) : [];
      reports.unshift({
        needId,
        reason,
        details: details || "",
        reportedAt: Date.now(),
      });
      localStorage.setItem(STORAGE_REPORTS, JSON.stringify(reports));
    } catch {
      // ignore
    }

    needsApiService.reportNeed(needId, reason, details).catch(() => {});
  },
};
