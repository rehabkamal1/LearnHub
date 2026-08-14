import { Component, inject, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ChatService } from '../../core/services/chat.service';
import { Conversation, ChatMessage } from '../../core/models/message.model';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="h-[calc(100vh-140px)] md:h-[calc(100vh-130px)] bg-white rounded-2xl md:rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row font-cairo" dir="rtl">
      
      <!-- SIDEBAR: CONVERSATIONS LIST -->
      <div [class]="selectedPartnerId ? 'hidden md:flex' : 'flex'" class="w-full md:w-80 border-b md:border-b-0 md:border-l border-slate-200/90 flex-col bg-slate-50/50 flex-shrink-0 h-full overflow-hidden">
        
        <div class="p-3.5 sm:p-4 border-b border-slate-200/80 bg-white flex items-center justify-between flex-shrink-0">
          <div>
            <h2 class="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
              <span>💬</span> المحادثات والرسائل Direct Messages
            </h2>
            <p class="text-[10px] sm:text-[11px] text-slate-400 font-medium mt-0.5">تواصل مباشر بين الطلاب والمعلمين</p>
          </div>
        </div>

        <div class="flex-1 overflow-y-auto divide-y divide-slate-100">
          <div 
            *ngFor="let conv of conversations" 
            (click)="selectConversation(conv)"
            [class]="selectedPartnerId === conv.partnerId ? 'bg-indigo-50/80 border-r-4 border-indigo-600' : 'hover:bg-slate-100/80'"
            class="p-3.5 sm:p-4 flex items-center gap-3 cursor-pointer transition-all active:bg-slate-200/60"
          >
            <div class="relative flex-shrink-0">
              <img [src]="conv.partnerAvatar" [alt]="conv.partnerName" class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl object-cover border border-slate-200">
              <span *ngIf="conv.unreadCount > 0" class="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                {{ conv.unreadCount }}
              </span>
            </div>

            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-black text-slate-900 truncate">{{ conv.partnerName }}</h4>
                <span class="text-[10px] text-slate-400 font-bold flex-shrink-0 ml-1">{{ conv.lastTime }}</span>
              </div>
              <p class="text-xs text-slate-500 truncate mt-1 font-medium">{{ conv.lastMessage }}</p>
            </div>
          </div>
        </div>

      </div>

      <!-- MAIN CHAT WINDOW -->
      <div *ngIf="activeConversation; else noChatTpl" [class]="selectedPartnerId ? 'flex' : 'hidden md:flex'" class="flex-1 flex flex-col bg-slate-50/40 min-w-0 h-full overflow-hidden">
        
        <!-- Chat Header (Pinned Top) -->
        <div class="p-3 sm:p-4 bg-white border-b border-slate-200/80 flex items-center justify-between shadow-xs flex-shrink-0 z-10">
          <div class="flex items-center gap-2.5 min-w-0">
            <!-- Mobile Back to List Button -->
            <button (click)="selectedPartnerId = null" class="md:hidden flex items-center gap-1 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex-shrink-0">
              <span>←</span>
              <span>الرسائل</span>
            </button>

            <img [src]="activeConversation.partnerAvatar" [alt]="activeConversation.partnerName" class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border border-indigo-100 flex-shrink-0">
            <div class="min-w-0">
              <h3 class="text-xs sm:text-sm font-black text-slate-900 truncate">{{ activeConversation.partnerName }}</h3>
              
              <!-- Typing Status vs Online Status -->
              <span *ngIf="isPartnerTyping" class="text-[10px] sm:text-[11px] text-indigo-600 font-extrabold flex items-center gap-1.5 animate-pulse">
                <span class="flex gap-0.5 items-center">
                  <span class="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style="animation-delay: 0ms;"></span>
                  <span class="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style="animation-delay: 150ms;"></span>
                  <span class="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style="animation-delay: 300ms;"></span>
                </span>
                يكتب الآن...
              </span>

              <span *ngIf="!isPartnerTyping" class="text-[10px] sm:text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> متصل الآن
              </span>
            </div>
          </div>
        </div>

        <!-- Messages Thread (Scrollable Middle) -->
        <div #messagesContainer class="flex-1 p-3 sm:p-4 md:p-6 overflow-y-auto space-y-3 scroll-smooth">
          
          <div *ngFor="let msg of currentMessages" class="w-full flex my-1.5">
            
            <!-- MY MESSAGE (Purple Bubble on LEFT) -->
            <div 
              *ngIf="msg.isMine" 
              class="ml-auto mr-0 max-w-[82%] sm:max-w-[75%] bg-gradient-to-l from-indigo-600 to-indigo-700 text-white rounded-2xl rounded-tl-none px-4 py-3 shadow-md space-y-1.5 min-w-[90px]"
            >
              <p class="break-words font-semibold text-xs leading-relaxed text-right">{{ msg.content }}</p>
              
              <div class="flex items-center justify-between gap-3 pt-1 border-t border-indigo-500/40">
                <span class="text-[9px] font-bold text-indigo-200">{{ msg.timestamp }}</span>
                
                <!-- Status Ticks -->
                <div class="flex items-center gap-0.5 text-xs font-black">
                  <!-- Single Tick ✓ (Delivered) -->
                  <span *ngIf="msg.status === 'sent' || (!msg.status && !msg.isRead)" class="text-indigo-200/90" title="تم الإرسال">✓</span>
                  <!-- Double Blue Ticks ✓✓ (Read) -->
                  <span *ngIf="msg.status === 'read' || msg.isRead" class="text-sky-300 font-extrabold tracking-tighter" title="تمت القراءة">✓✓</span>
                </div>
              </div>
            </div>

            <!-- OTHER PERSON'S MESSAGE (White Bubble on RIGHT) -->
            <div 
              *ngIf="!msg.isMine" 
              class="mr-auto ml-0 max-w-[82%] sm:max-w-[75%] bg-white border border-slate-200 text-slate-900 rounded-2xl rounded-tr-none px-4 py-3 shadow-xs space-y-1.5 min-w-[90px]"
            >
              <p class="break-words font-semibold text-xs leading-relaxed text-right">{{ msg.content }}</p>

              <div class="flex items-center justify-between gap-3 pt-1 border-t border-slate-100">
                <span class="text-[9px] font-bold text-slate-400">{{ msg.timestamp }}</span>
                <span class="text-[9px] font-bold text-slate-400">{{ activeConversation.partnerName }}</span>
              </div>
            </div>

          </div>

          <!-- 3-DOTS TYPING INDICATOR BUBBLE (On RIGHT side for Other Person) -->
          <div *ngIf="isPartnerTyping" class="w-full flex my-2">
            <div class="mr-auto ml-0 bg-white border border-indigo-150 rounded-2xl rounded-tr-none px-4 py-3 shadow-md flex items-center gap-2.5">
              <span class="text-xs font-black text-indigo-700 ml-1">{{ activeConversation.partnerName }} يكتب الآن</span>
              <div class="flex items-center gap-1.5 py-1">
                <span class="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce" style="animation-delay: 0ms;"></span>
                <span class="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce" style="animation-delay: 150ms;"></span>
                <span class="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce" style="animation-delay: 300ms;"></span>
              </div>
            </div>
          </div>

        </div>

        <!-- Chat Input Footer (Pinned Bottom) -->
        <div class="p-3 sm:p-4 bg-white border-t border-slate-200/80 flex-shrink-0 z-10">
          <form (ngSubmit)="send()" class="flex items-center gap-2 sm:gap-3">
            <input 
              type="text" 
              [(ngModel)]="newMessageText" 
              name="messageText"
              placeholder="اكتب رسالتك هنا..."
              class="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 sm:px-4 sm:py-3.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none min-w-0"
            >
            <button 
              type="submit" 
              [disabled]="!newMessageText.trim()"
              class="px-4 py-3 sm:px-6 sm:py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-2xl text-xs font-black shadow-md transition-all flex items-center gap-1 flex-shrink-0 cursor-pointer"
            >
              <span>إرسال</span>
              <span>🚀</span>
            </button>
          </form>
        </div>

      </div>

      <ng-template #noChatTpl>
        <div [class]="selectedPartnerId ? 'flex' : 'hidden md:flex'" class="flex-1 flex flex-col items-center justify-center p-8 sm:p-12 text-center text-slate-400 space-y-3 bg-slate-50/20 h-full">
          <div class="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-2xl">💬</div>
          <h4 class="text-base font-bold text-slate-700">اختر محادثة للبدء والتواصل</h4>
          <p class="text-xs">تصفح قائمة الرسائل الجانبية أو ابدأ محادثة مباشرة مع المدرسين من عروضهم.</p>
        </div>
      </ng-template>

    </div>
  `
})
export class ChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  chatService = inject(ChatService);
  route = inject(ActivatedRoute);

  selectedPartnerId: string | null = null;
  newMessageText: string = '';

  private pollingSub?: Subscription;
  private shouldScroll = true;

  get conversations(): Conversation[] {
    return this.chatService.conversations();
  }

  get activeConversation(): Conversation | undefined {
    if (!this.selectedPartnerId) return undefined;
    return this.conversations.find(c => c.partnerId === this.selectedPartnerId || String(c.partnerId) === String(this.selectedPartnerId));
  }

  get currentMessages(): ChatMessage[] {
    if (!this.selectedPartnerId) return [];
    return this.chatService.messagesList()[this.selectedPartnerId] || [];
  }

  get isPartnerTyping(): boolean {
    if (!this.selectedPartnerId) return false;
    return this.chatService.typingMap()[this.selectedPartnerId] || false;
  }

  ngOnInit() {
    const isMobile = window.innerWidth < 768;

    this.route.queryParams.subscribe(params => {
      const pid = params['partnerId'];
      if (pid) {
        this.selectedPartnerId = String(pid);
        this.chatService.ensureConversation(String(pid));
      } else {
        if (!isMobile && this.conversations.length > 0) {
          this.selectedPartnerId = this.conversations[0].partnerId;
          this.chatService.fetchMessages(this.selectedPartnerId).subscribe();
        } else {
          this.selectedPartnerId = null;
        }
      }
      this.shouldScroll = true;
    });

    // Real-time Live Polling every 3 seconds
    this.pollingSub = interval(3000).subscribe(() => {
      if (this.selectedPartnerId) {
        this.chatService.fetchMessages(this.selectedPartnerId).subscribe();
      }
    });
  }

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  ngOnDestroy() {
    if (this.pollingSub) {
      this.pollingSub.unsubscribe();
    }
  }

  selectConversation(conv: Conversation) {
    this.selectedPartnerId = conv.partnerId;
    this.chatService.fetchMessages(conv.partnerId).subscribe();
    this.shouldScroll = true;
  }

  send() {
    if (!this.newMessageText.trim() || !this.selectedPartnerId || !this.activeConversation) return;
    const partnerId = this.selectedPartnerId;
    const partnerName = this.activeConversation.partnerName;
    const text = this.newMessageText.trim();
    this.newMessageText = '';

    // 1. Send user message with single tick ✓ (Sent / Delivered) on LEFT side
    this.chatService.sendMessage(partnerId, partnerName, text).subscribe();
    this.shouldScroll = true;
    setTimeout(() => this.scrollToBottom(), 50);

    // 2. Partner reads the message and starts typing (3 bouncing dots trigger on RIGHT side)
    setTimeout(() => {
      if (this.selectedPartnerId === partnerId) {
        // Mark previous messages as read with Double Sky-Blue Ticks ✓✓
        this.chatService.markMessagesAsRead(partnerId);

        // Turn ON 3 bouncing dots typing indicator on RIGHT side
        this.chatService.setPartnerTyping(partnerId, true);
        this.shouldScroll = true;
        setTimeout(() => this.scrollToBottom(), 50);

        // 3. After 3 seconds of typing with 3 bouncing dots, partner replies on RIGHT side
        setTimeout(() => {
          if (this.selectedPartnerId === partnerId) {
            this.chatService.setPartnerTyping(partnerId, false);

            const replyMsg: ChatMessage = {
              id: 'reply_' + Date.now(),
              senderId: partnerId,
              senderName: partnerName,
              receiverId: 'me',
              receiverName: 'أنا',
              content: 'تم الاستلام والاطلاع على التفاصيل بنجاح! نلتقي في موعد الحصة. 👍',
              timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
              isMine: false,
              status: 'read',
              isRead: true
            };

            this.chatService.messagesList.update(dict => {
              const existing = dict[partnerId] || [];
              return { ...dict, [partnerId]: [...existing, replyMsg] };
            });

            this.shouldScroll = true;
            setTimeout(() => this.scrollToBottom(), 50);
          }
        }, 3000);
      }
    }, 600);
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) { }
  }
}
