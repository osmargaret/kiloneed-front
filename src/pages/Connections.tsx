import { useState, useEffect } from "react";
import { connectionsApiService } from "@/services/apiClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/MobileLayout";
import {
  Search,
  UserPlus,
  UserCheck,
  UserX,
  Users,
  Clock,
  X,
  MapPin,
  Sparkles,
  Send,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ConnectionRequest {
  id: number;
  name: string;
  avatar: string;
  avatarUrl?: string;
  mutualConnections: number;
  location?: string;
  requestAge?: string;
}

interface ConnectionSuggestion {
  id: number;
  name: string;
  avatar: string;
  avatarUrl?: string;
  mutualConnections: number;
  location: string;
  category: string;
}

interface Connection {
  id: number;
  name: string;
  avatar: string;
  avatarUrl?: string;
  mutualConnections: number;
  location: string;
  connectedSince: string;
}

const mockReceived: ConnectionRequest[] = [
  {
    id: 1,
    name: "Adaeze Okafor",
    avatar: "AO",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 12,
  },
  {
    id: 2,
    name: "Chinedu Eze",
    avatar: "CE",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 5,
  },
  {
    id: 3,
    name: "Fatima Bello",
    avatar: "FB",
    avatarUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 8,
  },
];

const mockSent: ConnectionRequest[] = [
  {
    id: 4,
    name: "Yusuf Abdullahi",
    avatar: "YA",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 3,
    requestAge: "2 days ago",
  },
  {
    id: 5,
    name: "Grace Amadi",
    avatar: "GA",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 7,
    requestAge: "5 days ago",
  },
];

const mockSuggestions: ConnectionSuggestion[] = [
  {
    id: 6,
    name: "Emeka Nwosu",
    avatar: "EN",
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 15,
    location: "Lagos",
    category: "Electronics",
  },
  {
    id: 7,
    name: "Halima Sani",
    avatar: "HS",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 9,
    location: "Abuja",
    category: "Fashion",
  },
  {
    id: 8,
    name: "Tunde Bakare",
    avatar: "TB",
    avatarUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 4,
    location: "Lagos",
    category: "Electronics",
  },
  {
    id: 9,
    name: "Ngozi Ibe",
    avatar: "NI",
    avatarUrl: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 11,
    location: "Port Harcourt",
    category: "Food",
  },
  {
    id: 10,
    name: "Segun Alade",
    avatar: "SA",
    avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 6,
    location: "Lagos",
    category: "Auto Parts",
  },
  {
    id: 11,
    name: "Amina Yusuf",
    avatar: "AY",
    avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 2,
    location: "Kano",
    category: "Textiles",
  },
];

const mockConnections: Connection[] = [
  {
    id: 12,
    name: "Bola Tinubu Jr",
    avatar: "BT",
    avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 20,
    location: "Lagos",
    connectedSince: "Jan 2025",
  },
  {
    id: 13,
    name: "Kemi Adeosun",
    avatar: "KA",
    avatarUrl: "https://images.unsplash.com/photo-1548142813-c348350df52b?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 14,
    location: "Abuja",
    connectedSince: "Mar 2025",
  },
  {
    id: 14,
    name: "David Okonkwo",
    avatar: "DO",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    mutualConnections: 8,
    location: "Enugu",
    connectedSince: "Feb 2025",
  },
];

type TabType = "my" | "received" | "suggestions" | "sent";

const cardVariant = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.25 } }),
  exit: { opacity: 0, x: -40, transition: { duration: 0.2 } },
};

export default function Connections() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>("my");
  const [searchQuery, setSearchQuery] = useState("");
  const [received, setReceived] = useState(mockReceived);
  const [sent, setSent] = useState(mockSent);
  const [suggestions, setSuggestions] = useState(mockSuggestions);
  const [connections, setConnections] = useState(mockConnections);

  useEffect(() => {
    connectionsApiService
      .getConnections()
      .then((remoteConns) => {
        if (Array.isArray(remoteConns) && remoteConns.length > 0) {
          const mapped = remoteConns.map((u: any) => ({
            id: u.id,
            name: u.name,
            avatar: (u.name || "KN").slice(0, 2).toUpperCase(),
            avatarUrl: u.avatar,
            mutualConnections: 8,
            location: u.location || "Lagos",
            connectedSince: "Verified Partner",
          }));
          setConnections((prev) => {
            const ids = new Set(mapped.map((m) => m.id));
            return [...mapped, ...prev.filter((p) => !ids.has(p.id))];
          });
        }
      })
      .catch(() => {});

    connectionsApiService
      .getSuggestions()
      .then((remoteSugs) => {
        if (Array.isArray(remoteSugs) && remoteSugs.length > 0) {
          const mapped = remoteSugs.map((u: any) => ({
            id: u.id,
            name: u.name,
            avatar: (u.name || "KN").slice(0, 2).toUpperCase(),
            avatarUrl: u.avatar,
            mutualConnections: 6,
            location: u.location || "Lagos",
            category: u.industry || "Electronics",
          }));
          setSuggestions((prev) => {
            const ids = new Set(mapped.map((m) => m.id));
            return [...mapped, ...prev.filter((p) => !ids.has(p.id))];
          });
        }
      })
      .catch(() => {});
  }, []);

  const accept = (id: number) => {
    const item = received.find((r) => r.id === id);
    if (item) {
      setReceived((r) => r.filter((x) => x.id !== id));
      setConnections((prev) => [
        {
          id: item.id,
          name: item.name,
          avatar: item.avatar,
          avatarUrl: item.avatarUrl,
          mutualConnections: item.mutualConnections,
          location: "Lagos",
          connectedSince: "Just now",
        },
        ...prev,
      ]);
      connectionsApiService.acceptRequest(id).catch(() => {});
      toast.success(`Connected with ${item.name}!`);
    }
  };

  const decline = (id: number) => {
    setReceived((r) => r.filter((x) => x.id !== id));
    connectionsApiService.declineRequest(id).catch(() => {});
    toast.info("Request declined");
  };

  const cancelSent = (id: number) => {
    setSent((s) => s.filter((x) => x.id !== id));
    toast.info("Request cancelled");
  };

  const connect = (id: number) => {
    const sug = suggestions.find((s) => s.id === id);
    if (sug) {
      setSuggestions((s) => s.filter((x) => x.id !== id));
      setSent((prev) => [
        {
          id: sug.id,
          name: sug.name,
          avatar: sug.avatar,
          avatarUrl: sug.avatarUrl,
          mutualConnections: sug.mutualConnections,
          requestAge: "Just now",
        },
        ...prev,
      ]);
      connectionsApiService.sendRequest(id).catch(() => {});
      toast.success(`Connection request sent to ${sug.name}!`);
    }
  };

  const removeSuggestion = (id: number) => {
    setSuggestions((s) => s.filter((x) => x.id !== id));
  };

  const filteredConnections = connections.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const goToProfile = (id: number) => navigate(`/profile/${id}`);

  const tabItems: { id: TabType; label: string; icon: any; count?: number; badgeVariant?: "destructive" | "primary" | "muted" }[] = [
    {
      id: "my",
      label: "My List",
      icon: Users,
      count: connections.length,
    },
    {
      id: "received",
      label: "Received",
      icon: UserCheck,
      count: received.length,
      badgeVariant: "destructive",
    },
    {
      id: "suggestions",
      label: "Suggest",
      icon: Sparkles,
      count: suggestions.length,
    },
    {
      id: "sent",
      label: "Sent",
      icon: Clock,
      count: sent.length,
    },
  ];

  return (
    <MobileLayout title="Connections">
      <div className="p-3 sm:p-4 max-w-2xl mx-auto w-full space-y-3 pb-24">
        
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search connections by name or city..."
            className="pl-10 h-10 rounded-xl bg-card border-border/70"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* ─── Modern 4-Tab Control Bar (Full Text Visible & Touch-Friendly) ─── */}
        <div className="flex items-center gap-1.5 p-1 bg-muted/60 dark:bg-card/70 rounded-2xl border border-border/60 backdrop-blur-sm overflow-x-auto scrollbar-none">
          {tabItems.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex-1 min-w-max py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all select-none whitespace-nowrap shrink-0",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                <tab.icon className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap font-semibold">{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 leading-none",
                      isActive
                        ? "bg-white text-primary dark:bg-black dark:text-primary-foreground"
                        : tab.badgeVariant === "destructive"
                        ? "bg-red-500 text-white"
                        : "bg-muted-foreground/20 text-foreground border border-border/50"
                    )}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ─── Tab Content ─── */}
        <div className="pt-1">
          {/* 1. My List / Connections */}
          {activeTab === "my" && (
            <div className="space-y-2.5">
              {filteredConnections.length === 0 ? (
                <div className="text-center py-12 px-4 rounded-2xl bg-card border border-border/50">
                  <Users className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm font-medium text-foreground">No connections found</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Connect with merchants and peers in your area to grow your trade network.
                  </p>
                </div>
              ) : (
                filteredConnections.map((c, i) => (
                  <motion.div key={c.id} custom={i} variants={cardVariant} initial="hidden" animate="visible">
                    <Card className="hover:border-primary/40 transition-colors shadow-xs">
                      <CardContent className="flex items-center gap-3 p-3">
                        <Avatar
                          className="h-11 w-11 cursor-pointer shrink-0 ring-1 ring-border shadow-xs"
                          onClick={() => goToProfile(c.id)}
                        >
                          <AvatarImage src={c.avatarUrl} alt={c.name} className="object-cover" />
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                            {c.avatar}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p
                            className="font-semibold text-foreground text-sm cursor-pointer hover:underline truncate"
                            onClick={() => goToProfile(c.id)}
                          >
                            {c.name}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5 truncate">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 shrink-0" />
                              {c.location}
                            </span>
                            <span>•</span>
                            <span>{c.mutualConnections} mutual</span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-xs px-3 rounded-xl border-border shrink-0 hover:bg-muted font-medium"
                          onClick={() => goToProfile(c.id)}
                        >
                          View
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </div>
          )}

          {/* 2. Received Requests */}
          {activeTab === "received" && (
            <div className="space-y-2.5">
              <AnimatePresence>
                {received.length === 0 ? (
                  <div className="text-center py-12 px-4 rounded-2xl bg-card border border-border/50">
                    <UserCheck className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                    <p className="text-sm font-medium text-foreground">No pending requests</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      When other merchants want to link with you, requests will appear here.
                    </p>
                  </div>
                ) : (
                  received.map((r, i) => (
                    <motion.div key={r.id} custom={i} variants={cardVariant} initial="hidden" animate="visible" exit="exit">
                      <Card className="hover:border-primary/40 transition-colors shadow-xs">
                        <CardContent className="flex items-center gap-3 p-3">
                          <Avatar
                            className="h-11 w-11 cursor-pointer shrink-0 ring-1 ring-border shadow-xs"
                            onClick={() => goToProfile(r.id)}
                          >
                            <AvatarImage src={r.avatarUrl} alt={r.name} className="object-cover" />
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                              {r.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p
                              className="font-semibold text-foreground text-sm cursor-pointer hover:underline truncate"
                              onClick={() => goToProfile(r.id)}
                            >
                              {r.name}
                            </p>
                            <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Users className="h-3 w-3 shrink-0" />
                              {r.mutualConnections} mutual connections
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <Button
                              size="sm"
                              className="h-8 px-3 text-xs rounded-xl gradient-blue text-primary-foreground font-medium shadow-xs"
                              onClick={() => accept(r.id)}
                            >
                              <Check className="h-3.5 w-3.5 mr-1" />
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              onClick={() => decline(r.id)}
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          )}

          {/* 3. Suggestions */}
          {activeTab === "suggestions" && (
            <div className="grid gap-2.5 grid-cols-2">
              <AnimatePresence>
                {suggestions.length === 0 ? (
                  <div className="col-span-2 text-center py-12 px-4 rounded-2xl bg-card border border-border/50">
                    <Sparkles className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                    <p className="text-sm font-medium text-foreground">All caught up!</p>
                    <p className="text-xs text-muted-foreground mt-1">Check back later for new peer recommendations.</p>
                  </div>
                ) : (
                  suggestions.map((s, i) => (
                    <motion.div key={s.id} custom={i} variants={cardVariant} initial="hidden" animate="visible" exit="exit">
                      <Card className="hover:border-primary/40 transition-colors shadow-xs h-full">
                        <CardContent className="flex flex-col items-center text-center p-3 sm:p-4 h-full justify-between gap-2.5">
                          <Avatar
                            className="h-14 w-14 cursor-pointer ring-2 ring-primary/20 shadow-xs"
                            onClick={() => goToProfile(s.id)}
                          >
                            <AvatarImage src={s.avatarUrl} alt={s.name} className="object-cover" />
                            <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                              {s.avatar}
                            </AvatarFallback>
                          </Avatar>

                          <div className="min-w-0 w-full space-y-0.5">
                            <p
                              className="font-semibold text-foreground text-xs sm:text-sm cursor-pointer hover:underline truncate"
                              onClick={() => goToProfile(s.id)}
                            >
                              {s.name}
                            </p>
                            <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
                              <MapPin className="h-3 w-3 shrink-0" />
                              {s.location}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {s.mutualConnections} mutual
                            </p>
                            <Badge variant="secondary" className="mt-1 text-[9px] px-1.5 py-0">
                              {s.category}
                            </Badge>
                          </div>

                          <div className="flex gap-1.5 w-full pt-1">
                            <Button
                              size="sm"
                              className="flex-1 h-7 text-xs rounded-xl gradient-blue text-primary-foreground font-medium"
                              onClick={() => connect(s.id)}
                            >
                              <UserPlus className="h-3 w-3 mr-1" />
                              Connect
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 w-7 p-0 rounded-xl text-muted-foreground hover:bg-muted"
                              onClick={() => removeSuggestion(s.id)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          )}

          {/* 4. Sent Requests */}
          {activeTab === "sent" && (
            <div className="space-y-2.5">
              <AnimatePresence>
                {sent.length === 0 ? (
                  <div className="text-center py-12 px-4 rounded-2xl bg-card border border-border/50">
                    <Send className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                    <p className="text-sm font-medium text-foreground">No outgoing requests</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Invitations you send to peers will appear here until they accept.
                    </p>
                  </div>
                ) : (
                  sent.map((s, i) => (
                    <motion.div key={s.id} custom={i} variants={cardVariant} initial="hidden" animate="visible" exit="exit">
                      <Card className="hover:border-primary/40 transition-colors shadow-xs">
                        <CardContent className="flex items-center gap-3 p-3">
                          <Avatar
                            className="h-11 w-11 cursor-pointer shrink-0 ring-1 ring-border shadow-xs"
                            onClick={() => goToProfile(s.id)}
                          >
                            <AvatarImage src={s.avatarUrl} alt={s.name} className="object-cover" />
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                              {s.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p
                              className="font-semibold text-foreground text-sm cursor-pointer hover:underline truncate"
                              onClick={() => goToProfile(s.id)}
                            >
                              {s.name}
                            </p>
                            <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                              <span>{s.mutualConnections} mutual</span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3 shrink-0" />
                                {s.requestAge}
                              </span>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 text-xs px-2.5 rounded-xl text-destructive hover:bg-destructive/10 shrink-0 font-medium"
                            onClick={() => cancelSent(s.id)}
                          >
                            <UserX className="h-3.5 w-3.5 sm:mr-1" />
                            <span className="hidden sm:inline">Cancel</span>
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          )}

        </div>

      </div>
    </MobileLayout>
  );
}