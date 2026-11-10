import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MapPin,
  Clock,
  Eye,
  MessageCircle,
  AtSign,
  Share2,
  Bookmark,
  Repeat2,
  FileText,
  Download,
  Send,
  Sparkles,
  Globe,
  Users,
  UserCheck,
  Lock,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  CornerDownRight,
} from "lucide-react";
import { toast } from "sonner";
import { Need, NeedChatMessage } from "@/types/need";
import { needsStore } from "@/services/needsStore";
import { MentionModal } from "./MentionModal";

interface NeedDetailModalProps {
  need: Need | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate?: () => void;
}

const PRIVACY_ICONS = {
  public: { label: "Public", icon: Globe, color: "text-blue-500 bg-blue-500/10" },
  connections: { label: "Connections", icon: Users, color: "text-emerald-500 bg-emerald-500/10" },
  groups: { label: "Groups", icon: UserCheck, color: "text-purple-500 bg-purple-500/10" },
  only_me: { label: "Only Me", icon: Lock, color: "text-muted-foreground bg-muted" },
};

export const NeedDetailModal: React.FC<NeedDetailModalProps> = ({
  need,
  open,
  onOpenChange,
  onUpdate,
}) => {
  if (!need) return null;

  const [activeTab, setActiveTab] = useState<"details" | "chat">("details");
  const [chatMessage, setChatMessage] = useState("");
  const [chats, setChats] = useState<NeedChatMessage[]>(need.chats || []);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(Boolean(need.isBookmarked));

  const currentUserName = localStorage.getItem("kiloneed_user_name") || "John Doe";

  // When modal opens, increment click count once!
  useEffect(() => {
    if (open && need) {
      needsStore.incrementClick(need.id);
      onUpdate?.();
    }
  }, [open, need?.id]);

  useEffect(() => {
    if (need) {
      setChats(need.chats || []);
    }
  }, [need]);

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;
    const msgText = chatMessage.trim();
    const newMsg = needsStore.addResponse(need.id, msgText);
    setChats((prev) => [...prev, newMsg]);
    setChatMessage("");
    onUpdate?.();
    toast.success("Message sent to " + need.author);

    // Simulate friendly auto-reply after 1.5s if not authored by user
    if (need.author !== currentUserName) {
      setTimeout(() => {
        const replyMsg: NeedChatMessage = {
          id: "reply_" + Date.now(),
          sender: need.author,
          senderAvatar: need.avatarUrl,
          text: `Hi ${currentUserName}! Thank you for attending to my need. Let me know your delivery terms or DM me to finalize.`,
          time: "Just now",
          isMine: false,
        };
        setChats((prev) => [...prev, replyMsg]);
        onUpdate?.();
      }, 1500);
    }
  };

  const handleToggleBookmark = () => {
    const saved = needsStore.toggleBookmark(need);
    setIsSaved(saved);
    toast.success(saved ? "Added to your favorites / bookmarks" : "Removed from bookmarks");
    onUpdate?.();
  };

  const handleRepost = () => {
    needsStore.repostNeed(need);
    toast.success("Reposted this need to your timeline!");
    onUpdate?.();
  };

  const privacyInfo = PRIVACY_ICONS[need.privacy] || PRIVACY_ICONS.public;
  const PrivacyIcon = privacyInfo.icon;

  // Format expiry remaining
  const remainingHours = Math.max(0, Math.round((need.expiresAt - Date.now()) / (3600 * 1000)));

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-xl max-h-[90vh] p-0 overflow-hidden rounded-2xl border-border bg-card flex flex-col">
          <DialogTitle className="sr-only">
            {need.author}'s Need
          </DialogTitle>
          <DialogDescription className="sr-only">
            {need.title || need.text || "Need details and author conversation"}
          </DialogDescription>
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-border bg-muted/20 shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <Avatar className="h-11 w-11 shrink-0 ring-2 ring-primary/20 shadow-xs">
                  <AvatarImage src={need.avatarUrl} alt={need.author} />
                  <AvatarFallback className="gradient-blue text-xs font-bold text-primary-foreground">
                    {need.avatar || need.author.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display font-bold text-foreground text-sm sm:text-base">
                      {need.author}
                    </span>
                    <Badge variant="outline" className={`text-[10px] px-2 py-0 gap-1 font-semibold ${privacyInfo.color}`}>
                      <PrivacyIcon className="h-2.5 w-2.5" />
                      {privacyInfo.label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5 flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-primary" />
                      {need.location} ({need.distanceKm} km away)
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1 text-primary font-medium">
                      <Clock className="h-3 w-3" />
                      {remainingHours > 0 ? `Expires in ${remainingHours}h` : "Expires soon"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ─── Requirement: Analytics (Clicks, Responses, Mentions) ─── */}
            <div className="grid grid-cols-3 gap-1.5 mt-2.5 pt-2 border-t border-border/60">
              <div className="p-1.5 px-2 rounded-lg bg-background border border-border/70 flex items-center gap-2">
                <div className="h-6 w-6 rounded-md bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                  <Eye className="h-3 w-3" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-foreground leading-tight">
                    {need.analytics?.clicks || 1}
                  </div>
                  <div className="text-[9px] text-muted-foreground font-medium truncate">
                    Clicks
                  </div>
                </div>
              </div>

              <div className="p-1.5 px-2 rounded-lg bg-background border border-border/70 flex items-center gap-2">
                <div className="h-6 w-6 rounded-md bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                  <MessageCircle className="h-3 w-3" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-foreground leading-tight">
                    {(need.analytics?.responses || 0) + chats.length}
                  </div>
                  <div className="text-[9px] text-muted-foreground font-medium truncate">
                    Responses
                  </div>
                </div>
              </div>

              <div className="p-1.5 px-2 rounded-lg bg-background border border-border/70 flex items-center gap-2">
                <div className="h-6 w-6 rounded-md bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
                  <AtSign className="h-3 w-3" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-foreground leading-tight">
                    {need.analytics?.mentions || 0}
                  </div>
                  <div className="text-[9px] text-muted-foreground font-medium truncate">
                    Mentions
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs for Details vs Chat */}
            <div className="flex gap-1.5 mt-2.5">
              <Button
                variant={activeTab === "details" ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTab("details")}
                className={`flex-1 h-7 text-[11px] font-semibold rounded-lg ${
                  activeTab === "details" ? "gradient-blue text-primary-foreground" : ""
                }`}
              >
                Need Details & Specs
              </Button>
              <Button
                variant={activeTab === "chat" ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTab("chat")}
                className={`flex-1 h-7 text-[11px] font-semibold rounded-lg gap-1 ${
                  activeTab === "chat" ? "gradient-blue text-primary-foreground" : ""
                }`}
              >
                <MessageCircle className="h-3 w-3" />
                Chat with Author ({chats.length})
              </Button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {activeTab === "details" ? (
              <div className="space-y-4">
                {/* Need Title & Description */}
                <div>
                  <h3 className="font-display font-semibold text-sm sm:text-base text-foreground leading-snug">
                    {need.title || need.text.slice(0, 60)}
                  </h3>
                  <p className="mt-2 text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed bg-muted/20 p-3 rounded-xl border border-border/60">
                    {need.text}
                  </p>
                </div>

                {/* Categories & Industry */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                    Industry & Categories
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {need.categories.map((cat) => (
                      <span
                        key={cat}
                        className="inline-flex items-center gap-1 rounded-lg bg-primary/10 text-primary px-2.5 py-1 text-xs font-semibold border border-primary/20"
                      >
                        <Sparkles className="h-3 w-3" />
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Media Section (Images, Videos, Documents) */}
                {need.media.length > 0 && (
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-2">
                      Attached Media & Documents ({need.media.length})
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {need.media.map((m, idx) => {
                        if (m.type === "image") {
                          return (
                            <div
                              key={idx}
                              className="rounded-xl overflow-hidden border border-border group relative bg-muted"
                            >
                              <img
                                src={m.url}
                                alt={m.alt || "Need media image"}
                                className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              {m.alt && (
                                <div className="p-2 text-[11px] text-muted-foreground bg-background/95 border-t border-border">
                                  <span className="font-semibold text-foreground">Alt: </span>
                                  {m.alt}
                                </div>
                              )}
                            </div>
                          );
                        } else if (m.type === "video") {
                          return (
                            <div key={idx} className="rounded-xl overflow-hidden border border-border bg-black">
                              <video src={m.url} controls className="w-full h-44 object-cover" />
                              <div className="p-2 text-[11px] text-white bg-black/80">
                                {m.name || "Video Attachment"}
                              </div>
                            </div>
                          );
                        } else {
                          // Document
                          return (
                            <div
                              key={idx}
                              className="p-3 rounded-xl border border-border bg-muted/30 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                  <FileText className="h-4 w-4" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-foreground truncate">
                                    {m.name || "Attached Document.pdf"}
                                  </p>
                                  <p className="text-[10px] text-muted-foreground">
                                    {m.size || "1.2 MB"} · Document
                                  </p>
                                </div>
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => toast.info(`Viewing ${m.name || "document"}`)}
                                className="h-7 text-xs px-2.5 rounded-lg shrink-0 gap-1"
                              >
                                <Download className="h-3 w-3" />
                                View
                              </Button>
                            </div>
                          );
                        }
                      })}
                    </div>
                  </div>
                )}

                {/* Expiry & Geofence Details */}
                <div className="p-3 rounded-xl bg-muted/40 border border-border/80 text-xs space-y-1.5 text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Distance from you:</span>
                    <span className="font-semibold text-foreground">
                      {need.distanceKm} km away
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Expiry countdown:</span>
                    <span className="font-semibold text-primary">
                      {remainingHours > 0 ? `${remainingHours} hours remaining` : "Expiring soon"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Target Privacy:</span>
                    <span className="font-semibold text-foreground capitalize">
                      {need.privacy.replace("_", " ")}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* ─── Requirement: User's chat with the author of the need ─── */
              <div className="flex flex-col h-full min-h-[300px]">
                <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-xs text-primary mb-3 flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>
                    Direct communication with <strong>@{need.author}</strong> regarding this need.
                  </span>
                </div>

                {/* Chat History */}
                <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
                  {chats.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground space-y-2">
                      <MessageCircle className="h-8 w-8 mx-auto text-muted-foreground/30" />
                      <p className="text-xs">No messages yet with @{need.author}.</p>
                      <p className="text-[11px] text-muted-foreground/80">
                        Type a message below to attend to this need or ask for details.
                      </p>
                    </div>
                  ) : (
                    chats.map((c) => (
                      <div
                        key={c.id}
                        className={`flex flex-col ${c.isMine ? "items-end" : "items-start"}`}
                      >
                        <div className="flex items-center gap-1.5 mb-0.5 text-[10px] text-muted-foreground">
                          <span className="font-semibold text-foreground/80">{c.sender}</span>
                          <span>·</span>
                          <span>{c.time}</span>
                        </div>
                        <div
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                            c.isMine
                              ? "gradient-blue text-primary-foreground rounded-br-xs"
                              : "bg-secondary text-foreground rounded-bl-xs border border-border/80"
                          }`}
                        >
                          {c.text}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Quick Presets */}
                <div className="flex items-center gap-1.5 py-2 overflow-x-auto scrollbar-none">
                  {[
                    "I can attend to this need",
                    "Is your budget negotiable?",
                    "Available for delivery today",
                  ].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setChatMessage(preset)}
                      className="text-[10px] bg-muted hover:bg-muted/80 text-foreground px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 border border-border"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                {/* Message Input */}
                <div className="flex items-center gap-2 pt-2 border-t border-border">
                  <Input
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                    placeholder={`Message @${need.author} about this need...`}
                    className="flex-1 h-9 text-xs rounded-xl bg-background border-border"
                  />
                  <Button
                    size="sm"
                    onClick={handleSendMessage}
                    disabled={!chatMessage.trim()}
                    className="gradient-blue text-primary-foreground h-9 px-3 rounded-xl gap-1 text-xs font-bold shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Footer Action Buttons */}
          <div className="p-2.5 sm:p-3 border-t border-border bg-muted/20 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                onClick={handleToggleBookmark}
                title={isSaved ? "Remove from bookmarks" : "Save to bookmarks"}
                className={`h-7.5 w-7.5 rounded-lg border-border/80 ${
                  isSaved ? "bg-primary/10 text-primary border-primary/30" : "hover:bg-muted"
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-primary" : ""}`} />
                <span className="sr-only">Bookmark</span>
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={handleRepost}
                title="Repost need"
                className="h-7.5 w-7.5 rounded-lg border-border/80 hover:bg-muted"
              >
                <Repeat2 className="h-3.5 w-3.5" />
                <span className="sr-only">Repost</span>
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={() => setMentionOpen(true)}
                title="Mention peer"
                className="h-7.5 w-7.5 rounded-lg border-primary/30 text-primary hover:bg-primary/10"
              >
                <AtSign className="h-3.5 w-3.5" />
                <span className="sr-only">Mention Peer</span>
              </Button>
            </div>

            {activeTab === "details" && (
              <Button
                size="sm"
                onClick={() => setActiveTab("chat")}
                className="gradient-blue text-primary-foreground h-7.5 px-3 text-[11px] font-semibold rounded-lg gap-1.5 shadow-xs"
              >
                <MessageCircle className="h-3 w-3" />
                <span>Respond Now</span>
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Mention Modal Popup */}
      <MentionModal
        need={need}
        open={mentionOpen}
        onOpenChange={setMentionOpen}
        onSuccess={onUpdate}
      />
    </>
  );
};
