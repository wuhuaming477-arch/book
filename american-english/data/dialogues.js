window.BOOK = window.BOOK || {};
window.BOOK.DIALOGUES = (window.BOOK.DIALOGUES || []).concat([
  {
    id: "dlg-d1-1",
    dimensionId: "d1",
    title: "破冰與寒暄：咖啡店排隊",
    variant: "初次見面",
    register: "casual",
    scenario: "週一早上，Mia 和 Ben 在街角咖啡店排隊等飲料，兩人完全不認識。",
    speakers: [
      { id: "A", name: "Mia" },
      { id: "B", name: "Ben" }
    ],
    lines: [
      { s: "A", en: "Hey, how's it going?", note: "最安全的破冰開場；重點在打招呼，不是在問你過得好不好。" },
      { s: "B", en: "Pretty good, just trying to wake up. How about you?", note: "標準回法是給一個短答案再反問，不會真的交代近況。" },
      { s: "A", en: "Same, honestly. I have a meeting at nine and I'm not ready.", note: "分享一點無害的小抱怨，讓對方有話可接。" },
      { s: "B", en: "Oh, brutal. Mondays, right?", note: "用短句附和，是美國人表達同理最常見的方式。" },
      { s: "A", en: "Every day feels like Monday lately." },
      { s: "B", en: "I feel that. I'm Ben, by the way.", note: "聊到一個段落才自我介紹，氣氛比較自然。" },
      { s: "A", en: "Mia. Nice to meet you." },
      { s: "B", en: "Nice to meet you too. Do you come here a lot?", note: "問對方是不是常客，是最安全的延伸話題。" },
      { s: "A", en: "Yeah, like three times a week. Their cold brew is dangerous." },
      { s: "B", en: "Good to know. I'm usually a drip coffee guy, but I might switch." },
      { s: "A", en: "You should. Anyway, I think they're calling my name.", note: "Anyway 是把對話收回、準備離開的信號。" },
      { s: "B", en: "I'll let you go. Have a good one!", note: "主動放對方走，比硬聊下去更體貼。" }
    ],
    culturalNotes: "How's it going 是招呼語，不是真正的問題，回答 Pretty good 再反問對方就夠了。安全話題是咖啡、天氣、通勤與工作，避開收入、年齡、政治、宗教與感情狀況。陌生人對話通常只有一兩分鐘，結束時會用 Anyway 或 I'll let you go 給彼此台階下。",
    keyPhrases: ["how's it going", "I feel that", "by the way", "have a good one"]
  },
  {
    id: "dlg-d1-2",
    dimensionId: "d1",
    title: "破冰與寒暄：辦公室茶水間",
    variant: "同事寒暄",
    register: "neutral",
    scenario: "新進員工 Dana 在辦公室茶水間遇到隔壁部門的同事 Greg，兩人第一次單獨說話。",
    speakers: [
      { id: "A", name: "Dana" },
      { id: "B", name: "Greg" }
    ],
    lines: [
      { s: "A", en: "Hey, I don't think we've met. I'm Dana, I started last week.", note: "先自我介紹並說明身分，是職場破冰的標準動作。" },
      { s: "B", en: "Nice to meet you, Dana. I'm Greg, I'm on the ops side." },
      { s: "A", en: "Nice to meet you. How long have you been here?", note: "問任期是安全話題，不涉及私人生活。" },
      { s: "B", en: "About four years now. It's a good place to be, honestly." },
      { s: "A", en: "Good to hear. Everyone's been really helpful so far." },
      { s: "B", en: "Yeah, people here are pretty friendly. Where did you move from?", note: "問對方從哪裡搬來，比問家庭狀況安全得多。" },
      { s: "A", en: "I was in Chicago for a few years, then I took a job in Austin." },
      { s: "B", en: "Oh nice, big change. How's the weather treating you?" },
      { s: "A", en: "Well, it's a lot hotter than I expected, but I'm getting used to it." },
      { s: "B", en: "Give it a summer, you'll be a pro. Let me know if you need anything.", note: "主動提供協助是美國同事之間很常見的善意表達。" },
      { s: "A", en: "Thanks, I appreciate it. I should get back to my desk.", note: "用 I should get back 離開，比直接說 I have to go 客氣。" },
      { s: "B", en: "Of course. Good luck with the onboarding." }
    ],
    culturalNotes: "職場寒暄的順序通常是自我介紹、問對方做了多久、再聊一個中性話題。美國同事之間很常聊居住地、天氣與工作內容，但不會追問家庭或感情。要離開時用 I should get back to my desk 這種委婉說法，對方通常會自然接話讓你走。",
    keyPhrases: ["I don't think we've met", "How long have you been here", "Good to hear", "I appreciate it"]
  },
  {
    id: "dlg-d1-3",
    dimensionId: "d1",
    title: "破冰與寒暄：與主管寒暄",
    variant: "與主管寒暄",
    register: "formal",
    scenario: "年度會議開始前，Kevin 在走廊遇到直屬主管 Ms. Carter，兩人寒暄並簡短聊到手上的提案。",
    speakers: [
      { id: "A", name: "Ms. Carter" },
      { id: "B", name: "Kevin" }
    ],
    lines: [
      { s: "A", en: "Good morning, Kevin. How are you doing today?" },
      { s: "B", en: "Good morning, Ms. Carter. I'm doing well, thank you. And yourself?", note: "先回應再反問，是下屬對主管的基本禮貌。" },
      { s: "A", en: "I'm well, thanks. Are you settled into the new role?" },
      { s: "B", en: "Yes, mostly. There's a lot to learn, but I'm enjoying it." },
      { s: "A", en: "That's good to hear. The first quarter is always the hardest." },
      { s: "B", en: "It is. I'm trying to get up to speed on the new system.", note: "把困難講成正在處理的事，而不是抱怨。" },
      { s: "A", en: "Well, if you run into trouble, let me know and I'll connect you with the right person." },
      { s: "B", en: "Thank you, I appreciate that. I'll keep that in mind." },
      { s: "A", en: "By the way, did you have a chance to look at the proposal?", note: "By the way 可以把寒暄自然轉進正事，不會顯得突兀。" },
      { s: "B", en: "I did. I have a few questions, but overall I think it's solid." },
      { s: "A", en: "Good. Let's discuss it after the meeting." },
      { s: "B", en: "Sounds good. I'll see you in there." }
    ],
    culturalNotes: "與主管寒暄時，先回應問候再反問 And yourself，是美國職場的基本功。用稱謂加姓稱呼主管，直到對方主動說你可以直呼其名。美國公司的階級感比亞洲淡，但主管仍然期待下屬先致意再開啟話題，談正事也會用 By the way 這種軟化過渡。",
    keyPhrases: ["And yourself", "That's good to hear", "I appreciate that", "By the way"]
  },
  {
    id: "dlg-d2-1",
    dimensionId: "d2",
    title: "餐廳咖啡與點餐：咖啡店櫃檯",
    variant: "櫃檯點餐",
    register: "casual",
    scenario: "Sam 走進連鎖咖啡店，在櫃檯向店員 Jules 點一杯飲料並調整內容。",
    speakers: [
      { id: "A", name: "Sam" },
      { id: "B", name: "Jules" }
    ],
    lines: [
      { s: "A", en: "Hey there. Can I get a medium iced latte, please?", note: "Can I get 是最自然的點餐句型，比直接說 I want 禮貌得多。" },
      { s: "B", en: "Sure thing. Any milk preference?" },
      { s: "A", en: "Oat milk, if you've got it.", note: "用 if you've got it 保留彈性，對方沒有時也不尷尬。" },
      { s: "B", en: "We do. Anything else?" },
      { s: "A", en: "Actually, could I get that with light ice?", note: "Actually 用來追加或修改需求，不會顯得挑剔。" },
      { s: "B", en: "Yeah, no problem. Anything to eat?" },
      { s: "A", en: "Hmm, do you still have the blueberry muffin?" },
      { s: "B", en: "We have one left. I'll warm it up for you." },
      { s: "A", en: "Perfect, thank you." },
      { s: "B", en: "That'll be eight forty-five.", note: "店員報價時常把數字念成一串，不會逐項解釋。" },
      { s: "A", en: "Can I pay with my phone?" },
      { s: "B", en: "Yeah, go ahead. Tap it right there." }
    ],
    culturalNotes: "櫃檯點餐用 Can I get 或 I'll have 起頭，直接說 I want 會顯得生硬。店員問 Anything else 時，標準回法是 That's all 或 That's it，不必解釋原因。客製化需求（少冰、換奶）直接講就好，店員通常很樂意配合。",
    keyPhrases: ["Can I get", "Sure thing", "Anything else", "That'll be"]
  },
  {
    id: "dlg-d2-2",
    dimensionId: "d2",
    title: "餐廳咖啡與點餐：餐廳點餐",
    variant: "餐廳點餐",
    register: "neutral",
    scenario: "Rachel 和朋友到餐廳用餐，沒有訂位，入座後向服務生 Marco 點餐。",
    speakers: [
      { id: "A", name: "Rachel" },
      { id: "B", name: "Marco" }
    ],
    lines: [
      { s: "A", en: "Hi, do you have a table for two? I don't have a reservation." },
      { s: "B", en: "Let me check. We can seat you by the window, if that works.", note: "先確認再給選項，是美國服務業的慣例。" },
      { s: "A", en: "That works, thank you." },
      { s: "B", en: "Here are your menus. Can I start you off with something to drink?" },
      { s: "A", en: "Could I get a glass of water and a house red, please?" },
      { s: "B", en: "Of course. Are you ready to order, or do you need a few minutes?", note: "這句是在確認你準備好了，不是在催你。" },
      { s: "A", en: "I need a minute, actually. What's the soup of the day?" },
      { s: "B", en: "It's a roasted tomato bisque. It's very good." },
      { s: "A", en: "That sounds great. I'll have the salmon, and my friend will have the pasta." },
      { s: "B", en: "Excellent choice. Any allergies I should know about?", note: "主動問過敏是標準流程，因為過敏在美國是很嚴肅的議題。" },
      { s: "A", en: "No allergies. Thank you." },
      { s: "B", en: "I'll put the order in and bring your drinks right out." }
    ],
    culturalNotes: "美國餐廳通常先問訂位，沒訂位直接問 Do you have a table for two 就可以。服務生問 Are you ready to order 是在確認你準備好了，回答 I need a minute 完全沒問題。美國服務生一定會問過敏與飲食限制，因為這關係到法律責任。",
    keyPhrases: ["do you have a table for two", "Can I start you off", "Are you ready to order", "soup of the day"]
  },
  {
    id: "dlg-d2-3",
    dimensionId: "d2",
    title: "餐廳咖啡與點餐：商務午餐",
    variant: "商務午餐",
    register: "formal",
    scenario: "Claire 在正式餐廳招待客戶 Mr. Alvarez，兩人一邊用餐一邊確認合作時程。",
    speakers: [
      { id: "A", name: "Mr. Alvarez" },
      { id: "B", name: "Claire" }
    ],
    lines: [
      { s: "A", en: "Thank you for making the time, Claire. I know your schedule is full.", note: "先感謝對方撥空，是商務場合的開場禮貌。" },
      { s: "B", en: "Of course, Mr. Alvarez. It's my pleasure. I hope the traffic wasn't too bad." },
      { s: "A", en: "Not at all. The restaurant was easy to find." },
      { s: "B", en: "Wonderful. Shall we look at the menu first, or would you prefer to discuss the proposal?", note: "把主導權交還給客戶，是招待方該有的分寸。" },
      { s: "A", en: "Let's order first. I find it hard to think on an empty stomach." },
      { s: "B", en: "That's a fair point. The fish here is excellent, if I may say so." },
      { s: "A", en: "Then I'll follow your recommendation." },
      { s: "B", en: "I'll let the server know. Now, regarding the timeline, I think we can move faster than I originally suggested." },
      { s: "A", en: "I appreciate the flexibility. What did you have in mind?" },
      { s: "B", en: "We could deliver the first phase by the end of next month, provided we get the data by Friday." },
      { s: "A", en: "That should be workable. I'll confirm with my team this afternoon." },
      { s: "B", en: "Thank you. I'll send a short summary after lunch." }
    ],
    culturalNotes: "商務午餐通常先寒暄再談正事，一坐下就開會會被視為急躁。用 Mr. 或 Ms. 加姓稱呼客戶，直到對方主動提議直呼其名。美國人常說 That's a fair point 來表示理解對方的理由，而不是直接否定。會後補一份書面摘要是美國職場的慣例。",
    keyPhrases: ["Thank you for making the time", "That's a fair point", "I appreciate the flexibility", "What did you have in mind"]
  },
  {
    id: "dlg-d3-1",
    dimensionId: "d3",
    title: "購物退換與服務櫃檯：試穿外套",
    variant: "試穿閒聊",
    register: "casual",
    scenario: "Jenna 在服飾店試穿外套，店員 Tori 過來招呼並幫忙找尺寸。",
    speakers: [
      { id: "A", name: "Jenna" },
      { id: "B", name: "Tori" }
    ],
    lines: [
      { s: "B", en: "Hey, let me know if you need any help!", note: "店員先給空間再表態可用，是美國零售的標準招呼。" },
      { s: "A", en: "Thanks! I'm just looking for now." },
      { s: "B", en: "Sounds good. If you want to try anything on, the fitting rooms are in the back." },
      { s: "A", en: "Actually, do you have this jacket in a medium?", note: "用 Actually 轉換話題，從純逛逛變成具體需求。" },
      { s: "B", en: "Let me check. I think we have one in the back." },
      { s: "A", en: "Awesome, thank you." },
      { s: "B", en: "Here you go. How does it fit?" },
      { s: "A", en: "Hmm, it's a little tight in the shoulders. Do you have a large?" },
      { s: "B", en: "We do, but it's the last one. Want me to grab it?" },
      { s: "A", en: "Yes, please. I think that might be the one." },
      { s: "B", en: "It looks great on you, honestly.", note: "美國店員常直接稱讚，但不必當成一定要買的壓力。" },
      { s: "A", en: "You think so? Okay, I'll take it." }
    ],
    culturalNotes: "I'm just looking 是美國零售的標準回應，不是拒絕店員，也不代表你不會買。店員通常會先保持距離，等你主動開口再上前。美國店員很常直接說 It looks great on you，但最後要不要買由你決定，沒人會逼你。",
    keyPhrases: ["just looking for now", "fitting rooms", "How does it fit", "I'll take it"]
  },
  {
    id: "dlg-d3-2",
    dimensionId: "d3",
    title: "購物退換與服務櫃檯：退換襯衫",
    variant: "退換貨",
    register: "neutral",
    scenario: "Marcus 帶著尺寸不合的襯衫回到店裡，在退換貨櫃檯與客服 Wendy 辦理換貨。",
    speakers: [
      { id: "A", name: "Marcus" },
      { id: "B", name: "Wendy" }
    ],
    lines: [
      { s: "A", en: "Hi, I bought this shirt last week, and it doesn't fit. Can I exchange it?", note: "先說明原因再提出請求，比直接要求更順。" },
      { s: "B", en: "Of course. Do you have the receipt?" },
      { s: "A", en: "Yes, here you go." },
      { s: "B", en: "Thank you. Let me look this up." },
      { s: "A", en: "I got a medium, but I think I need a large." },
      { s: "B", en: "We do have a large in stock. Would you like to exchange it for that?", note: "客服會先確認庫存再讓你選，避免白跑一趟。" },
      { s: "A", en: "Yes, please. Same color, if possible." },
      { s: "B", en: "Let me check. Yes, here's the large." },
      { s: "A", en: "Great. Do I need to pay anything extra?" },
      { s: "B", en: "No, the price is the same, so it's an even exchange.", note: "even exchange 指價格相同、不必補差價，是櫃檯常用說法。" },
      { s: "A", en: "Perfect, thank you for your help." },
      { s: "B", en: "You're welcome. Have a good day." }
    ],
    culturalNotes: "美國退換貨政策通常印在收據背面，沒有收據常常只能換貨不能退現金。提出退換時先說明原因再問能不能換，櫃檯人員通常會直接幫你處理。even exchange 是價格相同、不需補差價的換貨，與 refund 退現金是兩回事。",
    keyPhrases: ["Can I exchange it", "Do you have the receipt", "in stock", "even exchange"]
  },
  {
    id: "dlg-d3-3",
    dimensionId: "d3",
    title: "購物退換與服務櫃檯：客訴升級",
    variant: "客訴升級",
    register: "formal",
    scenario: "訂單延誤三週仍未到貨，Mr. Okafor 正式要求與店經理 Ms. Rivera 談解決方案。",
    speakers: [
      { id: "A", name: "Mr. Okafor" },
      { id: "B", name: "Ms. Rivera" }
    ],
    lines: [
      { s: "A", en: "Thank you for seeing me, Ms. Rivera. I want to resolve an issue with my order.", note: "開場先講目的，不是先發脾氣，主管才會進入解決模式。" },
      { s: "B", en: "Of course, Mr. Okafor. I'm sorry you've had trouble. Could you tell me what happened?" },
      { s: "A", en: "I placed the order three weeks ago, and it still hasn't arrived. I've called twice with no result." },
      { s: "B", en: "I understand how frustrating that must be. Let me pull up your account.", note: "先同理再查資料，是美國客服訓練的固定順序。" },
      { s: "A", en: "I'd like to know what the next step is, and when I can expect a resolution." },
      { s: "B", en: "I can see the shipment was delayed at the warehouse. I can either expedite a replacement or issue a full refund." },
      { s: "A", en: "I'd prefer the replacement, provided it can be delivered this week." },
      { s: "B", en: "I can guarantee delivery by Friday, and I'll waive the shipping fee." },
      { s: "A", en: "That would be acceptable. Will I receive a confirmation?" },
      { s: "B", en: "Yes, I'll email you the tracking number within the hour." },
      { s: "A", en: "Thank you. I appreciate you taking ownership of this." },
      { s: "B", en: "You're very welcome. Thank you for giving us the chance to fix it." }
    ],
    culturalNotes: "美國客服文化強調傾聽與同理，先說 I understand how frustrating that must be 再談方案。要求升級時，具體說出你要的結果（期限、換貨或退款）比反覆抱怨有效。waive the shipping fee 是很常見的補償方式，通常由主管裁量。",
    keyPhrases: ["resolve an issue", "Let me pull up your account", "full refund", "tracking number"]
  },
  {
    id: "dlg-d4-1",
    dimensionId: "d4",
    title: "問路交通與出行：街頭問路",
    variant: "街頭問路",
    register: "casual",
    scenario: "Leo 在市中心拿著手機找路，向路過的 Dee 問地鐵站與美術館怎麼走。",
    speakers: [
      { id: "A", name: "Leo" },
      { id: "B", name: "Dee" }
    ],
    lines: [
      { s: "A", en: "Excuse me, sorry to bother you. Do you know how to get to the subway?", note: "先致意再道歉打擾，是美國問路的固定開頭。" },
      { s: "B", en: "Oh, yeah, no worries. It's like two blocks that way." },
      { s: "A", en: "Two blocks, got it. Which way is that?" },
      { s: "B", en: "Sorry, I meant east. Head past the pharmacy and turn left.", note: "美國人常先用手勢再補方向，對方可能會再確認一次。" },
      { s: "A", en: "Past the pharmacy, then left. How far after that?" },
      { s: "B", en: "Maybe a three-minute walk. You'll see the entrance on the corner." },
      { s: "A", en: "Awesome, thank you so much." },
      { s: "B", en: "No problem. You can't miss it.", note: "這句是說標的物很明顯，不是保證你不會走錯。" },
      { s: "A", en: "Is it better to take the subway or just walk to the museum?" },
      { s: "B", en: "Honestly, I'd walk. It's about fifteen minutes and the weather's great." },
      { s: "A", en: "Good call. Thanks again!" },
      { s: "B", en: "Anytime. Have fun." }
    ],
    culturalNotes: "問路先用 Excuse me 引起注意，再加 sorry to bother you 降低打擾感。美國人指路常說 You can't miss it，意思是標的物很顯眼，不是保證你不會迷路。路人通常很樂意幫忙，但不會陪你走過去，問完就各自離開。",
    keyPhrases: ["Excuse me", "sorry to bother you", "You can't miss it", "Good call"]
  },
  {
    id: "dlg-d4-2",
    dimensionId: "d4",
    title: "問路交通與出行：旅館問交通",
    variant: "旅館問路",
    register: "neutral",
    scenario: "Nora 入住旅館後，向櫃檯人員 Victor 詢問去美術館與機場的交通方式。",
    speakers: [
      { id: "A", name: "Nora" },
      { id: "B", name: "Victor" }
    ],
    lines: [
      { s: "A", en: "Hi, I was wondering if you could help me with directions.", note: "用 I was wondering 開頭，比直接說 Can you 更委婉。" },
      { s: "B", en: "Of course. Where are you heading?" },
      { s: "A", en: "I'd like to get to the art museum this morning. What's the easiest way?" },
      { s: "B", en: "You can take the number twelve bus from the corner, or it's about a twenty-minute walk." },
      { s: "A", en: "Which would you recommend?", note: "美國服務人員很樂意給建議，直接問比自己在網路上猜更快。" },
      { s: "B", en: "If the weather holds, I'd walk. The bus can be slow at this hour." },
      { s: "A", en: "Good to know. And how do I get to the airport tomorrow?" },
      { s: "B", en: "We run a shuttle every thirty minutes. It leaves from the front entrance." },
      { s: "A", en: "Do I need to book it in advance?" },
      { s: "B", en: "It's not required, but I'd suggest signing up at the desk tonight." },
      { s: "A", en: "I'll do that. Thank you for your help." },
      { s: "B", en: "My pleasure. Enjoy your day." }
    ],
    culturalNotes: "I was wondering if you could 是美國人請人幫忙最常見的委婉句型。旅館櫃檯通常會先給選項，再附上自己的建議，這是服務業的專業表現。需要預約的服務（接駁車、餐廳）一定先問要不要提前訂，免得當場沒位子。",
    keyPhrases: ["I was wondering if you could", "What's the easiest way", "Which would you recommend", "in advance"]
  },
  {
    id: "dlg-d4-3",
    dimensionId: "d4",
    title: "問路交通與出行：班機延誤",
    variant: "班機延誤",
    register: "formal",
    scenario: "班機延誤兩小時，Ms. Boone 在登機口與航空公司客服 Derek 交涉改票與補償。",
    speakers: [
      { id: "A", name: "Ms. Boone" },
      { id: "B", name: "Derek" }
    ],
    lines: [
      { s: "A", en: "Excuse me. I'd like to know what options I have, given the delay.", note: "直接問選項，比質問為什麼延誤更容易得到實質協助。" },
      { s: "B", en: "Certainly, Ms. Boone. The flight is now departing at four forty, about two hours late." },
      { s: "A", en: "I have a connecting flight at six. Will I still make it?" },
      { s: "B", en: "Unfortunately, the connection is unlikely. I can rebook you on the next flight at seven fifteen." },
      { s: "A", en: "That would mean arriving very late. Is there another carrier I could transfer to?" },
      { s: "B", en: "Let me check. There is a partner airline with a six thirty departure, but I'd need to reissue your ticket." },
      { s: "A", en: "That would be preferable. What would I need to do?" },
      { s: "B", en: "I'll handle the reissue now, and your bag will be transferred automatically." },
      { s: "A", en: "Thank you. And what about meal vouchers for the wait?", note: "主動問補償是合理且常見的，不會被當成找碴。" },
      { s: "B", en: "I can issue a voucher for the terminal restaurants. It's valid today only." },
      { s: "A", en: "I appreciate your help. Where should I pick up the new boarding pass?" },
      { s: "B", en: "It will be sent to your email within a few minutes. Gate B twelve, Ms. Boone." }
    ],
    culturalNotes: "班機延誤時，先問 what options I have 比質問原因有效。航空客服有權重新開票與發餐券，但補償有既定規則，通常不會直接給現金。想改搭其他航空公司時，說明理由（轉機、接機、會議）比強調不方便更有用。",
    keyPhrases: ["what options I have", "rebook you", "That would be preferable", "boarding pass"]
  },
  {
    id: "dlg-d5-1",
    dimensionId: "d5",
    title: "醫療藥局與看診：藥局買成藥",
    variant: "藥局成藥",
    register: "casual",
    scenario: "Tess 過敏發作一週，到藥局向藥劑師 Nate 詢問哪一款成藥適合。",
    speakers: [
      { id: "A", name: "Tess" },
      { id: "B", name: "Nate" }
    ],
    lines: [
      { s: "A", en: "Hey, do you have something for allergies?" },
      { s: "B", en: "Yeah, we have a few. What kind of symptoms are you having?", note: "藥劑師一定先問症狀，這是安全流程，不是盤問。" },
      { s: "A", en: "Mostly a runny nose and itchy eyes. It's been going on for a week." },
      { s: "B", en: "Got it. Are you taking anything else right now?" },
      { s: "A", en: "Just my daily vitamin." },
      { s: "B", en: "Okay. This one is usually the first choice, and it doesn't cause much drowsiness." },
      { s: "A", en: "Sounds good. How often do I take it?" },
      { s: "B", en: "One tablet a day. Don't exceed the dose on the label.", note: "美國藥品標示寫得很細，藥劑師會提醒你照標示吃。" },
      { s: "A", en: "Got it. Can I take it with food?" },
      { s: "B", en: "You can. If it doesn't help in a few days, give us a call." },
      { s: "A", en: "Will do. Thanks so much." },
      { s: "B", en: "No problem. Feel better." }
    ],
    culturalNotes: "美國藥局的成藥多放在開放架上，但不少藥需要藥劑師確認才能賣。描述症狀用 I'm having 這種日常說法，藥劑師會問得很細，那是安全流程。美國人常說 Feel better 代替再見，是很自然的送別用語。",
    keyPhrases: ["something for allergies", "What kind of symptoms", "How often do I take it", "give us a call"]
  },
  {
    id: "dlg-d5-2",
    dimensionId: "d5",
    title: "醫療藥局與看診：診所報到",
    variant: "診所報到",
    register: "neutral",
    scenario: "Owen 到診所看診，在櫃檯完成報到並回答護理師 Nurse Lin 的基本問題。",
    speakers: [
      { id: "A", name: "Owen" },
      { id: "B", name: "Nurse Lin" }
    ],
    lines: [
      { s: "A", en: "Hi, I have an appointment at two thirty. Owen Miller." },
      { s: "B", en: "Hi, Owen. Let me get you checked in. Do you have your insurance card with you?" },
      { s: "A", en: "Yes, here it is." },
      { s: "B", en: "Thank you. And I'll need a photo ID as well.", note: "保險卡加照片身分證是美國診所的標準要求。" },
      { s: "A", en: "Oh, right. Here you go." },
      { s: "B", en: "Perfect. Can you confirm your date of birth and current address?" },
      { s: "A", en: "March twelfth, nineteen eighty-eight. The address is still the same." },
      { s: "B", en: "Got it. Are you still taking the same medications?" },
      { s: "A", en: "Yes, the same ones. No changes." },
      { s: "B", en: "Any allergies we should know about?", note: "過敏與用藥每次都會重問，因為病歷可能已經變動。" },
      { s: "A", en: "No, none that I know of." },
      { s: "B", en: "Great. Have a seat, and the doctor will be with you shortly." }
    ],
    culturalNotes: "美國診所報到一定會要保險卡與照片身分證，這是常態，不是刁難。櫃檯人員會逐一核對生日與地址，因為病歷必須完全精確。描述用藥與過敏要主動講清楚，美國醫療體系把病人視為自己健康資料的第一來源。",
    keyPhrases: ["checked in", "insurance card", "photo ID", "date of birth"]
  },
  {
    id: "dlg-d5-3",
    dimensionId: "d5",
    title: "醫療藥局與看診：門診問診",
    variant: "門診問診",
    register: "formal",
    scenario: "Mr. Feld 咳嗽三週未癒，門診時向醫師 Dr. Nguyen 描述症狀並討論後續檢查。",
    speakers: [
      { id: "A", name: "Mr. Feld" },
      { id: "B", name: "Dr. Nguyen" }
    ],
    lines: [
      { s: "A", en: "Thank you for seeing me, Doctor. I've had this cough for about three weeks." },
      { s: "B", en: "I'm sorry to hear that. Could you describe the cough for me?", note: "先同理再問細節，是美國醫師的固定問診節奏。" },
      { s: "A", en: "It's dry, mostly at night, and it wakes me up." },
      { s: "B", en: "Have you noticed any fever, shortness of breath, or chest pain?" },
      { s: "A", en: "No fever. No chest pain, but I do get a bit winded on the stairs." },
      { s: "B", en: "All right. Let me listen to your lungs. Take a deep breath in, please." },
      { s: "A", en: "Okay, like this?" },
      { s: "B", en: "Yes, that's good. Now breathe out slowly. Your lungs sound clear, which is reassuring." },
      { s: "A", en: "That's a relief. Do you think it's just a virus?" },
      { s: "B", en: "It's possible, but given the duration, I'd like to order a chest X-ray to rule out anything else.", note: "rule out 是先排除嚴重可能，不代表醫師已經懷疑你得了重病。" },
      { s: "A", en: "That makes sense. When would I get the results?" },
      { s: "B", en: "Within two days. I'll also prescribe something to help you sleep. Call us if the symptoms worsen." }
    ],
    culturalNotes: "美國醫師看診一定會先問症狀的時間、頻率與誘因，這些細節直接影響診斷。rule out 是醫師常用詞，意思是先排除嚴重可能，不是已經懷疑你得了重病。美國醫療非常鼓勵病人提問，醫師通常會主動確認你是否理解接下來的處置。",
    keyPhrases: ["I'm sorry to hear that", "chest X-ray", "rule out", "if the symptoms worsen"]
  }
  // ---- d5 end ----
]);
