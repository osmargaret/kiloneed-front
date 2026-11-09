import { useState, useEffect } from "react";
import { messagesApiService } from "@/services/apiClient";
import { MobileLayout } from "@/components/MobileLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Send, AtSign, Clock, AlertTriangle, Package, ShoppingBag, VideoIcon, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import AttachmentMenu from "@/components/chat/AttachmentMenu";
import VoiceRecorder from "@/components/chat/VoiceRecorder";
import LocationPicker from "@/components/chat/LocationPicker";
import MediaPreview from "@/components/chat/MediaPreview";

// Mock data
const mockNeedThreads = [
  {
    id: "n1",
    type: "need" as const,
    title: "Looking for a web developer",
    status: "active",
    expiresAt: "2026-04-15",
    unread: 3,
    guests: [
      { id: "g1", name: "Sarah Chen", avatar: "", lastMessage: "I can help with React projects", time: "2m ago", unread: 2 },
      { id: "g2", name: "Mike Johnson", avatar: "", lastMessage: "What's your budget range?", time: "1h ago", unread: 1 },
      { id: "g3", name: "Emma Davis", avatar: "", lastMessage: "Sent you my portfolio", time: "3h ago", unread: 0 },
    ],
  },
  {
    id: "n2",
    type: "need" as const,
    title: "Need office furniture ASAP",
    status: "active",
    expiresAt: "2026-04-05",
    unread: 1,
    guests: [
      { id: "g4", name: "Alex Turner", avatar: "", lastMessage: "We have standing desks in stock", time: "30m ago", unread: 1 },
    ],
  },
  {
    id: "n3",
    type: "need" as const,
    title: "Graphic designer needed",
    status: "expired",
    expiresAt: "2026-03-20",
    unread: 0,
    guests: [],
  },
];

const mockCommodityThreads = [
  {
    id: "c1",
    type: "commodity" as const,
    title: "Premium Wireless Headphones",
    status: "active",
    unread: 2,
    guests: [
      { id: "g5", name: "Lisa Park", avatar: "", lastMessage: "Is this still available?", time: "15m ago", unread: 1 },
      { id: "g6", name: "John Doe", avatar: "", lastMessage: "Can you do bulk pricing?", time: "2h ago", unread: 1 },
    ],
  },
  {
    id: "c2",
    type: "commodity" as const,
    title: "Ergonomic Office Chair",
    status: "draft",
    unread: 0,
    guests: [
      { id: "g7", name: "Tom Wilson", avatar: "", lastMessage: "Draft - hidden", time: "1d ago", unread: 0 },
    ],
  },
];

type MessageItem = {
  id: string;
  sender: string;
  text: string;
  time: string;
  isMine: boolean;
  mention?: string;
  type?: "text" | "image" | "video" | "voice" | "location";
  mediaUrl?: string;
  duration?: number;
  lat?: number;
  lng?: number;
};

const mockConversations: Record<string, MessageItem[]> = {
  g1: [
    { id: "m1", sender: "Sarah Chen", text: "Hi! I saw your need for a web developer.", time: "10:00 AM", isMine: false },
    { id: "m2", sender: "You", text: "Yes! We need someone with React experience.", time: "10:05 AM", isMine: true },
    { id: "m3", sender: "Sarah Chen", text: "I can help with React projects. I have 5 years of experience.", time: "10:08 AM", isMine: false },
    { id: "m4", sender: "You", text: "@Mike Johnson can you also take a look at this?", time: "10:12 AM", isMine: true, mention: "Mike Johnson" },
    { id: "m5", sender: "Sarah Chen", text: "Here's a link to my portfolio. Let me know if you'd like to discuss further!", time: "10:15 AM", isMine: false },
  ],
  g2: [
    { id: "m6", sender: "Mike Johnson", text: "Hello, I'm interested in the developer role.", time: "9:00 AM", isMine: false },
    { id: "m7", sender: "You", text: "Great! What's your hourly rate?", time: "9:15 AM", isMine: true },
    { id: "m8", sender: "Mike Johnson", text: "What's your budget range?", time: "9:30 AM", isMine: false },
  ],
  g5: [
    { id: "m9", sender: "Lisa Park", text: "Is this still available?", time: "11:00 AM", isMine: false },
  ],
  g6: [
    { id: "m10", sender: "John Doe", text: "Hi, I'm interested in bulk orders.", time: "8:00 AM", isMine: false },
    { id: "m11", sender: "You", text: "Sure, how many units?", time: "8:30 AM", isMine: true },
    { id: "m12", sender: "John Doe", text: "Can you do bulk pricing?", time: "9:00 AM", isMine: false },
  ],
};

type View = "list" | "guests" | "conversation";

const Messages = () => {
  const [activeTab, setActiveTab] = useState("needs");
  const [view, setView] = useState<View>("list");
  const [selectedThread, setSelectedThread] = useState<typeof mockNeedThreads[0] | typeof mockCommodityThreads[0] | null>(null);
  const [selectedGuest, setSelectedGuest] = useState<{ id: string; name: string } | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [mentioning, setMentioning] = useState(false);
  const [attachedFile, setAttachedFile] = useState<{ file: File; type: "image" | "video" } | null>(null);
  const [locationOpen, setLocationOpen] = useState(false);
  const [conversations, setConversations] =
    useState<Record<string, MessageItem[]>>(mockConversations);

  useEffect(() => {
    messagesApiService
      .getConversations()
      .then((remoteConvs) => {
        if (Array.isArray(remoteConvs) && remoteConvs.length > 0) {
          remoteConvs.forEach((rc: any) => {
            if (rc.last_message && selectedGuest) {
              setConversations((prev) => prev);
            }
          });
        }
      })
      .catch(() => {});
  }, [selectedGuest]);

  const handleThreadClick = (thread: typeof mockNeedThreads[0] | typeof mockCommodityThreads[0]) => {
    if (thread.status === "expired") return;
    setSelectedThread(thread);
    if (thread.guests.length === 1) {
      setSelectedGuest(thread.guests[0]);
      setView("conversation");
    } else {
      setView("guests");
    }
  };

  const handleGuestClick = (guest: { id: string; name: string }) => {
    setSelectedGuest(guest);
    setView("conversation");
  };

  const handleBack = () => {
    if (view === "conversation" && selectedThread && selectedThread.guests.length > 1) {
      setView("guests");
      setSelectedGuest(null);
    } else {
      setView("list");
      setSelectedThread(null);
      setSelectedGuest(null);
    }
    setAttachedFile(null);
  };

  const handleSend = () => {
    if (!newMessage.trim() && !attachedFile) return;
    if (attachedFile) {
      toast.success(`${attachedFile.type === "image" ? "Image" : "Video"} sent!`);
      setAttachedFile(null);
    }
    if (newMessage.trim() && selectedGuest) {
      const msgText = newMessage.trim();
      const item: MessageItem = {
        id: `m-${Date.now()}`,
        sender: "You",
        text: msgText,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isMine: true,
      };
      setConversations((prev) => ({
        ...prev,
        [selectedGuest.id]: [...(prev[selectedGuest.id] || []), item],
      }));
      messagesApiService.sendMessage(1, msgText).catch(() => {});
      toast.success("Message sent!");
    }
    setNewMessage("");
    setMentioning(false);
  };

  const handleInputChange = (val: string) => {
    setNewMessage(val);
    setMentioning(val.includes("@"));
  };

  const handleFileSelect = (file: File, type: "image" | "video") => {
    setAttachedFile({ file, type });
    toast.info(`${type === "image" ? "Image" : "Video"} attached. Send when ready.`);
  };

  const handleVoiceSend = (blob: Blob, duration: number) => {
    toast.success(`Voice note sent (${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, "0")})`);
  };

  const handleLocationSend = (lat: number, lng: number, label: string) => {
    toast.success(`Location shared: ${label}`);
  };

  const handleVideoCall = () => {
    toast.info("Video call feature coming soon! This requires WebRTC setup.");
  };

  const isDraft = selectedThread?.status === "draft";
  const threads = activeTab === "needs" ? mockNeedThreads : mockCommodityThreads;
  const messages = selectedGuest ? conversations[selectedGuest.id] || [] : [];

  // Conversation view — full screen, hide bottom nav
  if (view === "conversation" && selectedGuest) {
    return (
      <MobileLayout
        title={selectedGuest.name}
        showBack
        onBack={handleBack}
        hideBottomNav
        headerRight={
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={handleVideoCall}>
            <VideoIcon className="h-4 w-4" />
          </Button>
        }
      >        <div className="flex flex-col h-full flex-1 min-h-0 justify-between">
          {isDraft && (
            <div className="bg-muted px-4 py-2 flex items-center gap-2 text-sm text-muted-foreground border-b border-border shrink-0">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Draft mode — messages hidden.
            </div>
          )}
          <ScrollArea className="flex-1 min-h-0 px-3 py-4">
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3">
                    <MessageCircle className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium text-foreground">No messages yet</p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-[220px]">
                    Send a message to start chatting with {selectedGuest.name}.
                  </p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.isMine ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 ${
                      msg.isMine
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-muted text-foreground rounded-bl-md"
                    }`}>
                      <p className="text-sm">
                        {msg.mention ? (
                          <>
                            {msg.text.split(`@${msg.mention}`).map((part, i, arr) => (
                              <span key={i}>
                                {part}
                                {i < arr.length - 1 && (
                                  <span className={`font-semibold ${
                                    msg.isMine ? "text-primary-foreground/90 underline" : "text-primary underline"
                                  }`}>
                                    @{msg.mention}
                                  </span>
                                )}
                              </span>
                            ))}
                          </>
                        ) : msg.text}
                      </p>
                      <p className={`text-xs mt-1 ${msg.isMine ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          {/* Input area pinned to bottom */}
          <div className="border-t border-border bg-background/95 backdrop-blur-md px-3 py-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] shrink-0">
            <div className="space-y-2 max-w-3xl mx-auto">
              {attachedFile && (
                <MediaPreview
                  file={attachedFile.file}
                  type={attachedFile.type}
                  onRemove={() => setAttachedFile(null)}
                />
              )}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <AttachmentMenu
                  onFileSelect={handleFileSelect}
                  onLocationShare={() => setLocationOpen(true)}
                  disabled={isDraft}
                />
                <VoiceRecorder onSend={handleVoiceSend} disabled={isDraft} />
                <Button
                  variant={mentioning ? "default" : "outline"}
                  size="icon"
                  className="h-9 w-9 shrink-0 text-xs"
                  onClick={() => {
                    setMentioning(!mentioning);
                    setNewMessage(mentioning ? newMessage.replace(/@$/, "") : newMessage + "@");
                  }}
                  disabled={isDraft}
                >
                  <AtSign className="h-4 w-4" />
                </Button>
                <Input
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  className="flex-1 bg-secondary/80 border-border text-sm"
                  disabled={isDraft}
                />
                <Button onClick={handleSend} disabled={(!newMessage.trim() && !attachedFile) || isDraft} className="h-9 w-9 p-0 shrink-0 gradient-blue text-primary-foreground">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
        <LocationPicker
          open={locationOpen}
          onOpenChange={setLocationOpen}
          onSend={handleLocationSend}
        />
      </MobileLayout>
    );
  }

  // Guest list view
  if (view === "guests" && selectedThread) {
    return (
      <MobileLayout
        title={selectedThread.title}
        showBack
        onBack={handleBack}
      >
        <div className="p-3 space-y-3">
          <p className="text-sm text-muted-foreground">Select a conversation</p>
          {selectedThread.guests.map((guest) => (
            <Card
              key={guest.id}
              className="cursor-pointer transition-colors hover:bg-muted/50"
              onClick={() => handleGuestClick(guest)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={guest.avatar} />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {guest.name.split(" ").map(n => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground">{guest.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{guest.lastMessage}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xs text-muted-foreground">{guest.time}</span>
                  {guest.unread > 0 && (
                    <Badge className="bg-primary text-primary-foreground text-xs">{guest.unread}</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </MobileLayout>
    );
  }

  // List view
  return (
    <MobileLayout title="Messages">
      <div className="p-3 max-w-3xl mx-auto space-y-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full grid grid-cols-2">
            <TabsTrigger value="needs" className="gap-2">
              <Package className="h-4 w-4" /> Needs
            </TabsTrigger>
            <TabsTrigger value="commodities" className="gap-2">
              <ShoppingBag className="h-4 w-4" /> Commodities
            </TabsTrigger>
          </TabsList>
          <TabsContent value={activeTab} className="mt-4 space-y-3">
            {threads.length === 0 && (
              <p className="text-center text-muted-foreground py-12">No messages yet</p>
            )}
            {threads.map((thread) => (
              <Card
                key={thread.id}
                className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                  thread.status === "expired" ? "opacity-50" : ""
                } ${thread.status === "draft" ? "border-dashed border-muted-foreground/40" : ""}`}
                onClick={() => handleThreadClick(thread)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground truncate">{thread.title}</h3>
                      {thread.status === "expired" && (
                        <Badge variant="destructive" className="text-xs gap-1">
                          <AlertTriangle className="h-3 w-3" /> Expired
                        </Badge>
                      )}
                      {thread.status === "draft" && (
                        <Badge variant="secondary" className="text-xs">Draft</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {thread.guests.length} conversation{thread.guests.length !== 1 ? "s" : ""}
                      {"expiresAt" in thread && thread.status === "active" && (
                        <span className="ml-2 inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Expires {thread.expiresAt}
                        </span>
                      )}
                    </p>
                  </div>
                  {thread.unread > 0 && (
                    <Badge className="bg-primary text-primary-foreground ml-3">{thread.unread}</Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </MobileLayout>
  );
};

export default Messages;
