window.BOOK = window.BOOK || {};

/* 第 1–5 章：破冰與寒暄 / 餐廳咖啡與點餐 / 購物退換與服務櫃檯 / 問路交通與出行 / 醫療藥局與看診 */

window.BOOK.NODES = (window.BOOK.NODES || []).concat([
  /* ---------------- d1 破冰與寒暄 ---------------- */
  {
    id: "n1-1",
    dimensionId: "d1",
    title: "「How's it going?」不是問句是招呼",
    summary: "這句話的功能是確認關係還在，而不是索取你的近況報告。",
    confusion: "critical",
    phase: "p1",
    driverTags: [1, 6],
    oldParadigm:
      "台灣人學到的是 How are you 是一個問句，所以被問到時會認真回答「我最近還可以，家裡一切都好」。但在美國，櫃檯店員、鄰居、同事說 How's it going? 時，預設答案只有三種長度：一句 Good, thanks、一個 Pretty good、或一句 Can't complain。它其實是一個訊號：我看見你了，我們的關係正常。它的時間預算是兩秒，超過就變成你在傾倒情緒，而對方並沒有準備好接。",
    disruptionMechanism:
      "這句話的運作機制是話輪交換的最小單位。發話者用問句形式啟動互動，但把內容槽留空，意思是「我不要求你提供資訊」。正確的處理是把回答壓到最短，然後立刻把話輪還回去：Good, how about you? 或 Doing well, thanks. 語域上它落在中性偏口語；正式場合會換成 How are you doing today?，熟朋友之間會換成 What's up? 或 How've you been?。同一個功能有三到四個語域版本，選錯版本比答錯內容更明顯。",
    transitionRisk:
      "最常見的兩個錯。第一個是把回答寫成一段：I'm fine, my mother is sick and my project is late——對方會立刻後退一步，因為你把招呼升級成傾訴。第二個是直接翻譯中文的「吃飽了嗎」邏輯，說 Have you eaten yet?，這在美國會被聽成真的在問你要不要去吃飯，然後對方會停下來等你把話說完。另一個邊界是：當對方停下腳步、看著你說 How's it going? 時，預設答案會變長到兩句，取決於對方有沒有真的停住。",
    newOrder:
      "可靠的模型是：招呼問句等於關係訊號加話輪交接，不等於資訊請求。回應公式是「一個形容詞加一個回問」：Good, how about you?、Pretty good, you?。當你真的想聊近況，要用另一個訊號把關係層級打開，例如 How have you been? I haven't seen you in a while.——這句才真正索取資訊。判斷標準很簡單：對方的腳步有沒有停下來。停下來就是邀請，邊走邊說就是招呼。",
    powerGame:
      "誰被預設？預設你知道這是招呼而不是問句，而這個預設從來沒有人教過。答錯的代價由你承擔，而且是以人格的形式：認真回答會被歸類為情緒負擔重，不回答直接走過去會被歸類為冷淡。中文母語者特別吃虧，是因為中文的招呼語（早、吃飽沒、最近如何）本身也帶資訊，但資訊量由關係決定；美式版本的資訊量由腳步有沒有停下來決定。這個差異無法從課本學到，只能靠觀察誰在什麼時候停下來。",
  },
  {
    id: "n1-2",
    dimensionId: "d1",
    title: "Small talk 的安全題庫與地雷",
    summary: "small talk 的目標是把關係溫度調到剛好，不是交換有價值的資訊。",
    confusion: "high",
    phase: "p2",
    driverTags: [1, 6, 2],
    oldParadigm:
      "台灣人熟悉的寒暄是最近怎麼樣、家裡還好嗎、小孩幾年級了，問的是關係網裡的位置。搬到美國就變成審問：How old are you? Are you married? How much do you make? 這些在美國是隱私題，不是關心。安全的題庫其實很窄：天氣（Crazy weather we've been having）、在地事件（Did you catch the game last night?）、場合本身（This line is ridiculous）、工作的表面（What do you do?），以及對方剛剛提到的東西。安全題的共同點是：答案可以很淺，而且不會揭露任何人的弱點。",
    disruptionMechanism:
      "small talk 的機制是共同話題的最小公分母。它用低風險話題製造雙向的微小回饋：一方丟出一個可觀察的客觀對象（天氣、活動、食物），另一方確認並加一點個人評價，於是雙方都得到「我被回應了」的訊號。話題深度由時間長度決定：三十秒的寒暄停留在客觀面，兩分鐘的閒聊才會進入個人偏好（I grew up in Taiwan）。真正被交換的不是資訊，而是「我們可以對話」這個事實。也因此有明確的退出點：當你感覺對方回答變短，就該換話題或收尾。",
    transitionRisk:
      "最容易踩的地雷有三類。第一類是隱私題：年齡、收入、宗教、政治、婚姻狀況、健康細節，即使是真心關心也要等對方先開口。第二類是負面宣洩：I hate this city 在剛認識時會被讀成情緒風險。第三類是把寒暄當訪談：連續問三個問題卻不給自己的資訊，對方會覺得被審問。另一個邊界是區域差異：紐約的寒暄短而快，德州會多聊兩句，矽谷常直接跳到工作內容，同一句話在不同城市的容忍度並不一樣。",
    newOrder:
      "可靠的做法是「一個觀察加一個感受加一個回問」：This rain is ridiculous. I didn't bring an umbrella. How about you? 這個結構同時提供了話題、自己的位置與對方的入口，而且隨時可以停在哪一段。判斷安全度的準則是：這個話題能不能在十秒內結束？能不能讓對方不透露任何隱私就回答？兩個都是 Yes 就是好話題。當對方主動加深（開始講細節）你才跟著加深，這是美式寒暄最重要的規則。",
    powerGame:
      "誰被預設？預設你知道哪些話題是隱私，而這條線在美國比在台灣嚴格得多，並且畫在個人自主上，而不是長幼有序上。踩雷的代價不對稱：問錯一個問題不會被當成文化差異，而會被當成沒有界線感，這個印象會跟著你走完整個社交場合。中文母語者吃虧在於中文寒暄的基礎是關係確認（你是我認識的人，所以我關心你的處境），美式寒暄的基礎是陌生人之間的舒適度管理。出發點不同，同一句關心話聽起來就完全不同。",
  },
  {
    id: "n1-3",
    dimensionId: "d1",
    title: "自我介紹的電梯版本",
    summary: "自我介紹的長度與內容由場合決定；準備三個長度版本比背一個萬用版本有用。",
    confusion: "high",
    phase: "p2",
    driverTags: [4, 5],
    oldParadigm:
      "台灣人的自我介紹常從頭銜與單位開始：我在某某公司當工程師，接著等對方問細節。美國人的自我介紹通常從你做什麼的口語版開始，而且會先給一個可聊的鉤子。另一個常見錯是把自己的名字解釋一遍：My name is Ming-Han, it means bright in Chinese. 這在社交場合通常是多餘的，因為沒有人在記你的名字怎麼寫。反過來，美國人常見的開頭 Hi, I'm Sarah. Nice to meet you. 只講兩秒就結束，接下來是對方的回合。",
    disruptionMechanism:
      "自我介紹的功能是提供對話入口，不是交付履歷。機制上有三個變數：場合（商務、派對、鄰居）、關係的預期長度、以及你要不要被追問。好的版本會故意留一個可追問的細節：I work in logistics, basically I make sure stuff gets from A to B without getting lost. 這句同時給了身份、領域與一個可以笑的細節。語域上，商務場合用 I'm a product manager at a small startup downtown，派對用 I do product stuff at a startup, it's chaos but I like it。同一份資訊，兩種壓縮率。",
    transitionRisk:
      "常見錯誤是講太長：把學歷、職涯歷程、目前專案一口氣講完，對方會開始找出口。另一個是講太滿：I'm a senior software engineer specializing in distributed systems 這種句子會讓對方不知道該接什麼。第三個邊界是名字的處理：非母語者常因為名字難唸而先道歉（My name is hard to pronounce），這其實會讓對方更緊張；比較好的做法是主動給一個簡化版或綽號。最後要注意場合切換：派對講完整頭銜顯得僵硬，面試只講一句則顯得準備不足。",
    newOrder:
      "可靠的模型是準備三個長度：一句版（I'm a nurse at County General）、三句版（身份加一個細節加一個鉤子）、以及三十秒版（給面試或需要交代背景的場合）。切換的觸發點是對方的下一個問題：問 What do you do? 給一句版，問 How did you get into that? 給三句版。判斷自己講太多的訊號是：對方沒有插話、眼神開始飄、或回應只剩 Oh, cool。出現這三個訊號就立刻收尾，把話輪還回去。",
    powerGame:
      "誰被預設？預設你能用母語速度把自己的背景講成一個可消化的單位，而這需要一種自我敘事的訓練。講不好的人不是沒有內容，而是沒有結構，於是被聽成層級較低。中文母語者吃虧在兩點：一是中文自我介紹習慣先講單位與頭銜（權威來源在組織），美式版本先講你做的事（權威來源在個人）；二是怕英文不夠好而講得極短，結果對方沒有任何可以接的鉤子，對話在三十秒內結束，而這個沉默會被歸因於「這個人沒什麼好聊的」。",
  },
  {
    id: "n1-4",
    dimensionId: "d1",
    title: "轉換話題與結束對話的訊號",
    summary: "轉場與收尾是少數有明確腳本的動作；做得好會被記住，做不好會留下尷尬。",
    confusion: "high",
    phase: "p3",
    driverTags: [3, 6],
    oldParadigm:
      "台灣人的收尾常靠氣氛變淡或直接走開，頂多說一句我先走了。在美國，直接消失會被解讀成不禮貌，而硬生生打斷又太直接。另一個常見誤區是把中文的「改天再聊」直接翻成 Let's chat again someday，這在美國不會被當成承諾，只會被當成一句沒有內容的話。美國人真正在用的是一組固定的收尾訊號，而這組訊號是可以背起來的。",
    disruptionMechanism:
      "收尾的機制是先宣告、再執行。第一階段是預告：I should let you get back to it、I don't want to keep you、I'm going to grab some water，這一句讓對方知道你即將離開，對方會開始收束自己的話。第二階段是感謝或回顧：It was great catching up、Thanks for the tip about the parking。第三階段是未來動作：Let's do this again, I'll text you，然後才是實際離開。轉換話題的機制類似，用橋接句把舊話題關掉並打開新話題：That's wild. Speaking of which, did you hear about the new park? 關鍵是回應與轉折成對出現，缺了回應就變成你在逃離話題。",
    transitionRisk:
      "最常見的錯是跳過預告直接離開，或是預告之後又聊了五分鐘——預告一旦發出就該執行，否則會被解讀成你其實不想走。另一個錯是把拒絕與收尾混在一起：I have to go 聽起來像被打斷而不是主動結束；比較好的是 I need to head out, but this was fun。第三個邊界是線上對話：訊息沒有身體訊號，所以要用更明確的文字收尾（Gotta run, talk soon!），否則對方會繼續傳訊息。還要注意 Let's hang out sometime 是禮貌性結束，不是邀約；真的要約就必須接時間與具體動作。",
    newOrder:
      "可靠的收尾公式是宣告、回顧、未來動作三句：I should get going. It was really good talking with you. Let's grab coffee next week, I'll text you. 轉換話題的公式是承認、橋接、新話題：Ha, that's true. Speaking of which, how's the new place? 判斷收尾時機的訊號是：對方開始看手機、回答只剩單字、或身體轉向別的方向。當你自己是被留下的那一方，最舒服的回應是 Nice talking to you 然後轉身，不需要補救。",
    powerGame:
      "收尾訊號是社交資本的展示：懂得優雅離開的人會被邀請第二次。誰被預設？預設你從小就學會這套三段式，而這在美國是社交基本功。做不到的人會被看成很難聊或黏人，尤其在商務場合與聚會裡，這個印象會影響後續的合作機會。中文母語者吃虧在於中文的收尾靠默契，沒有可模仿的語句；再加上怕打斷別人，於是常常站著等對方先開口，或在最後一刻突然消失。代價是每一次對話都留下一點尷尬，而尷尬會累積成「跟這個人聊天很累」的印象。",
  },
  {
    id: "n1-5",
    dimensionId: "d1",
    title: "附和與沉默的節奏",
    summary: "附和是美式對話的節拍器；不會附和的人會被誤讀為冷淡或不同意。",
    confusion: "paradigm",
    phase: "p3",
    driverTags: [1, 5],
    oldParadigm:
      "台灣人聽話時的典型反應是點頭與眼神，頂多嗯、對。這在中文裡是很好的傾聽訊號，但搬到美國就會被解讀成你在敷衍或根本沒在聽。美國人期待的附和是有聲的：Oh nice、Really?、No way、That's crazy、I know, right?。另一個極端是過度附和：每一句都 Wow, that's amazing!，聽起來像客服而不是朋友。真正的難點是節奏：什麼時候該出聲、出幾次、沉默多久算正常。",
    disruptionMechanism:
      "附和的機制是話輪管理。美式對話的沉默容忍度很低：兩秒以上的空白就會被當成訊號，說明對方沒興趣或沒聽懂。因此聽者會用短促的反應填補空白，作用是我還在聽，你繼續。附和同時在定位你的參與程度：Right 是中性確認，Oh really? 是邀請對方展開，I know, right? 是建立同盟。沉默在這套系統裡不是中立，而是被解讀為否定——很多誤會就是這樣產生的。節奏上，母語者會在對方句子結束前就插入附和，用來鼓勵對方繼續講。",
    transitionRisk:
      "三個常見邊界。第一，附和的強度要跟上內容：對方講一件小事你說 That's insane，會被當成誇張。第二，語調比字面重要：Really? 講得太平會變成懷疑，講得上揚才是驚訝。第三，沉默的用法完全不同：美國人講完重要的事會停一下等你回應，如果你不解讀這個停頓，話題就結束了。另一個邊界是線上會議：沒有肢體訊號，附和要更明確（Mm-hmm、Got it），否則會被當成沒在聽；但過多的 Yeah 會蓋掉對方的聲音。",
    newOrder:
      "可靠的模型是：把附和當成節拍，而不是評價。準備一個三層語塊庫——確認層（Right、Got it、Makes sense）、驚訝層（Oh wow、No way、Really?）、同盟層（I know, right?、Same here），依對方內容的強度挑選。回應的時機是對方句子結束後的半秒內，超過一秒就變成你沒在聽。當你真的需要時間思考，用 Hmm, let me think about that 先接住，不要用沉默。沉默只在兩種時候是安全的：對方在講需要情緒空間的壞消息，或是你已經用眼神與點頭表示在聽。",
    powerGame:
      "附和是隱形的語言資本，也是最難被察覺的階級標記。誰被預設？預設你有這套節拍，而節拍是從小在家庭與同儕互動中內化的。不會附和的人不會被說英文不好，會被說這個人很冷，或他好像不太同意。中文母語者吃虧在於把傾聽的重點放在理解內容，而不是回饋訊號；於是聽懂了卻沒出聲，被誤讀成沒聽懂。更麻煩的是這個誤讀會反向運作：對方以為你沒興趣，於是講得更短更淺，你得到的情境就越來越少，最後連練習的機會都沒有。",
  },

  /* ---------------- d2 餐廳咖啡與點餐 ---------------- */
  {
    id: "n2-1",
    dimensionId: "d2",
    title: "訂位與入座",
    summary: "訂位與入座是一串固定的話輪；漏掉一句就會被晾在門口。",
    confusion: "high",
    phase: "p1",
    driverTags: [6, 2],
    oldParadigm:
      "台灣人進餐廳常直接走進去找位置，或問有位子嗎。美國的流程是：先在門口櫃檯前站一下，等服務生抬頭，然後講出兩個資訊——幾個人、要不要坐裡面，例如 Two for one, please.。台灣人常犯的錯是站在門口等服務生主動來問，或直接用 Is there any seat?，這種問法在美國聽起來像在問有沒有空位可以自己坐。另外，訂位電話的開場不是我要訂位，而是 I'd like to make a reservation for two at seven.，而且常會被要求留電話與信用卡。",
    disruptionMechanism:
      "餐廳入口腳本由三個資訊槽組成：人數（Two for one、Party of four）、時間（at seven、in about twenty minutes）、以及偏好（booth if you have one、inside, please）。服務生靠這三個槽就能完成帶位，缺一個就會反問。現場候位時，服務生會問 Name, please? 或 How many?，回答時只要講名字或人數，多講解釋反而拖慢流程。另一個機制是等待區：美國餐廳通常要你先在櫃檯等，服務生會喊名字而不是帶位，這是效率設計，不是冷淡。語域上餐廳屬於服務語域，用 please 與 could I 即可。",
    transitionRisk:
      "三個常見坑。第一，把人數講成 For two people, we want a table.，語法沒錯但語序錯，服務生會再問一次。第二，在尖峰時段要求不等：熱門餐廳不接受現場候位以外的選項，說 I don't want to wait 也不會加快，頂多讓你改去吧台。第三，訂位時間的表達：at seven thirty 是標準，around 7:30 也行，但說 seven thirty in the evening 是多餘的。另一個邊界是入座後的第一次互動：服務生問 Something to drink? 是要你先點飲料，還沒看菜單就說 Could I get a minute? 或 We need a minute to look over the menu.。",
    newOrder:
      "可靠的模型是把餐廳入口想成填三個格子：人數、時間、偏好。現場版是 Two, please. 或 Hi, two of us.；訂位版是 I'd like to make a reservation for two at seven this Friday.。入座後的第一句決定節奏：先說 I'll have a water with lemon, please.，服務生就會給你時間看菜單。判斷能不能坐下的訊號是服務生說 Go ahead and have a seat 或直接帶位；如果你被晾在櫃檯，通常是缺一個資訊槽，而不是故意不理你。整個流程的目標不是表現英文，而是讓服務生少問一次。",
    powerGame:
      "誰被預設？預設你知道站在門口等與直接坐下的分別，知道櫃檯是流程起點。美國餐廳的櫃檯同時是效率與控制的節點：它決定誰被帶位、誰被延後、誰被安排到吧台。不懂腳本的人不是被歧視，而是被歸類為沒來過的人，服務生會用更慢的語速與更多的解釋對待你，等待時間也因此變長。中文母語者吃虧在於台灣餐廳常由客人自己找位置，主導權在客人手上；美式流程把主動權交還給店方，你不主動給資訊就會被當成不配合，而不是被服務。",
  },
  {
    id: "n2-2",
    dimensionId: "d2",
    title: "點餐客製化與過敏原",
    summary: "客製化與過敏原是點餐裡最需要精準的兩件事；講不清楚的代價會出現在盤子上或醫院裡。",
    confusion: "critical",
    phase: "p1",
    driverTags: [3, 5, 6],
    oldParadigm:
      "台灣人點餐常說一份牛肉麵，頂多加一句不要辣。美國的點餐是一個可修改的物件：主菜、熟度、配菜、醬汁、要不要加起司，全部有固定問法。台灣人常犯的錯是把中文的我要直接翻成 I want a steak，聽起來像在下命令；也常把不要加翻成 I don't want to add onion，服務生會困惑，因為那不是可勾選的選項。過敏原更是高風險：中文常說我對花生過敏，英文要講 I'm allergic to peanuts，兩者的重量差很多。",
    disruptionMechanism:
      "點餐的機制是以菜單項目為基底，加上可選參數。標準句型是 I'll have the salmon, grilled, with rice instead of fries.，依序填了主菜、烹調方式、替換配菜。客製化有三個固定動詞：sub 替換、hold 不要加、add 加。Hold the onions.、Can I sub the fries for a salad?、Could I add avocado? 過敏原的機制不同：它不是偏好而是醫療資訊，所以要用 I'm allergic to X，服務生會立刻在單子上標記並通知廚房。如果只是不喜歡，用 I don't eat pork 或 I'm vegetarian 即可，這兩句的處理流程比過敏輕很多。語域上 I'll have 是中性偏口語，I'd like 稍正式，I want 偏命令。",
    transitionRisk:
      "幾個高風險邊界。第一，過敏與不喜歡的差別：說 I don't want peanuts 廚房可能只當偏好處理，交叉污染照樣發生，過敏一定要講 I'm allergic to peanuts, it's serious.。第二，熟度有固定詞：rare、medium rare、medium、medium well、well done，不要自己發明。第三，ask 與 request 的差別：Could I ask for no cilantro? 是請求，I want no cilantro 是命令，服務生對後者的反應會變慢。另一個邊界是過敏原詢問：服務生問 Any allergies? 時要主動講，沒問也要講，因為廚房不會猜。還有 I'm vegetarian 與 I'm vegan 不同，後者連蛋奶都不吃。",
    newOrder:
      "可靠的模型是：主菜用 I'll have the X；修改用 hold、sub、add 三個動詞；過敏用 I'm allergic to X, it's serious.；不吃的東西用 I don't eat X。點完可以請對方複誦：Could you repeat that back to me?，這在客製化多的時候非常值得。最後一句萬用的確認是 So that's the salmon, grilled, with a salad, no onions, right?——把單子上的內容唸回來，比再解釋一次有效十倍。判斷有沒有講清楚的訊號是：服務生有沒有在單子上寫下來；沒寫就是沒聽懂。",
    powerGame:
      "過敏原的權力分配非常不對稱：餐廳有義務處理，但前提是你講得出來。誰被預設？預設你能用英文講清楚醫療資訊，而且知道要主動講。講不清楚的人吃到的代價由自己的身體承擔，而這個代價從來不會被歸因於語言。中文母語者吃虧在於中文的過敏與不吃在口語裡常被混用（我不敢吃花生），翻譯後就會掉進偏好那一格。另一層權力是：會講 hold 與 sub 的人被當成熟客，服務生更樂意配合；不會講的人被當成麻煩，修改請求常被略過。",
  },
  {
    id: "n2-3",
    dimensionId: "d2",
    title: "咖啡店黑話與尺寸",
    summary: "咖啡店的點單是一套壓縮過的語塊；講得順就快，講得慢就被後面的人盯著。",
    confusion: "high",
    phase: "p2",
    driverTags: [5, 6],
    oldParadigm:
      "台灣人點咖啡常說一杯拿鐵，中杯，去冰。直接翻成 One latte, medium, no ice 會卡住，因為美國咖啡店的語序與尺寸名稱完全不同。尺寸不叫 small、medium、large，而叫 tall、grande、venti（連鎖體系），其他店家則用 8、12、16 oz。台灣人也很容易把去冰翻成 no ice，但美式咖啡店的冰塊是預設，熱飲要講 hot；外帶要講 to go。另一個常見錯是把少冰講成 a little ice，店員會不知道你要多少。",
    disruptionMechanism:
      "咖啡店點單的機制是壓縮到店員能聽懂的最小單位。標準結構是尺寸、溫度、飲品、客製、奶種，例如 Venti iced latte, oat milk, no sugar.，把四個參數壓進八個字。客製化的固定詞有：奶種（whole、skim、oat、almond、soy）、濃縮（an extra shot、double shot）、甜度（half sweet、no sugar、one pump）、以及冰量（light ice、no ice、extra ice）。店員的問句也有固定套路：For here or to go?、Any room for cream?、Anything else?，這三句分別對應內用外帶、要不要留空間加奶精、以及加購。回答用最短形式即可：To go.、No, thanks.、That's it.",
    transitionRisk:
      "幾個常見邊界。第一，尺寸名稱是店家專有的：在獨立咖啡店講 grande 會被當成你在裝懂，通用做法是講 16 oz 或直接說 large。第二，black 的意思：Black coffee 是不加奶也不加糖，說 I'll take it black 是標準講法，不要說 without milk。第三，奶種的陷阱：oat milk 很普遍，但 almond 與 soy 有過敏風險，店員通常會問。另一個邊界是語速：咖啡店是全美語速最快的場景之一，聽不懂時最有效的補救是 Sorry, could you repeat that?，不要試圖重新解釋整個需求。",
    newOrder:
      "可靠的模型是：先決定內用外帶（for here / to go），再講尺寸、溫度、飲品、客製，最後用 That's it. 收尾。萬用的安全句是 Hi, can I get a large hot latte with oat milk?——即使不知道尺寸名稱，用 large 與 hot 也能完成交易。當店員連珠炮問三個問題時，可以一個一個回答，不需要一次講完。判斷自己講對的訊號是：店員直接按鍵、沒有反問。當你不確定能不能客製，直接問 Can I get that with oat milk?，比假設可以更安全。",
    powerGame:
      "咖啡店是移民最常被壓縮成刻板印象的地方。誰被預設？預設你熟悉這套壓縮語塊，而這套語塊是美國日常消費文化的產物。不熟的人會被後面排隊的人不耐煩地看，店員也會提高語速。代價表面上是等待時間，實際上是「這個人不屬於這裡」的訊號，久了會讓人開始避免去咖啡店，進而減少練習機會。中文母語者吃虧在於台灣的咖啡店是坐下來慢慢點的節奏，店員會等你；美式櫃檯是邊排邊想的節奏，想太久就會被推著走。這個節奏差異才是真正的門檻，而不是那幾個尺寸名稱。",
  },
  {
    id: "n2-4",
    dimensionId: "d2",
    title: "結帳、刷卡與小費",
    summary: "結帳與小費是美國少數有強制社會規則的環節；搞錯的代價是尷尬或被記住。",
    confusion: "critical",
    phase: "p1",
    driverTags: [6, 1],
    oldParadigm:
      "台灣人結帳的直覺是付錢、拿發票、走人。美國的結帳有幾個台灣沒有的步驟：服務生會問 Split or together?（分開還是一起）、要不要加小費、以及刷卡時的簽名流程。台灣人常犯的錯是聽到 Do you want to pay together? 時愣住，或在刷卡機上不知道該按多少小費。更常見的是直接說 I want to pay by card，聽起來像在下指令。另一個誤區是覺得小費是給服務生的個人恩惠，不給也沒關係——實際上小費是美國餐飲業薪資結構的一部分。",
    disruptionMechanism:
      "結帳機制分三層。第一層是帳單分工：Together 或 Separate，要拆帳可以說 Could we split it? 或 We want to split the check.。第二層是付款方式：Cash 或 Card，刷卡時服務生會問 Credit or debit?，接著在螢幕上選小費百分比（常見 15%、18%、20%）。第三層是列印與簽名：很多機器會問 Tip 15 / 18 / 20 或 Custom，選完再簽名；有些店家會自動加 18% 的 service charge，這時就不用再給小費。櫃檯咖啡店的規則不同：通常會有 tip jar，螢幕上也會問要不要加 tip，兩種都不強制，但外帶櫃檯常見 10% 上下。機制的核心是：小費不是獎勵，而是工資的一部分。",
    transitionRisk:
      "幾個關鍵邊界。第一，自動服務費：帳單上若有 service charge 18%，再給一次就變成雙重支付，要先看帳單。第二，小費百分比：午餐 15% 到 18%、晚餐 18% 到 20% 是常見標準，快餐櫃檯不強制。第三，刷卡簽名：有些機器在螢幕上問 tip，選錯就無法回頭，不確定時選 Custom 自己輸入。另一個邊界是分帳的數學：Could we split it evenly?（平均分）與 Could I pay for mine separately?（各付各的）不同，後者通常要等服務生重印帳單。最後，現金小費與刷卡小費都會進到同一個池子，但現金有時能直接交到服務生手上。",
    newOrder:
      "可靠的模型是三句話：結帳時說 Check, please. 或 Could we get the check?；分工時說 Together 或 Could we split it?；付款時說 Card, please.，然後在螢幕上選小費。最穩定的做法是把小費當成固定成本：晚餐直接按 20%，省下猶豫的時間。當你不確定有沒有服務費，直接問 Is the service charge already included?，這句話不會冒犯任何人。判斷流程是否順利的訊號是：服務生沒有再回來問問題。",
    powerGame:
      "小費制度把工資風險轉嫁給服務生，也把懂不懂規矩的壓力轉嫁給客人。誰被預設？預設你知道該給多少、什麼時候不用給。不懂的人在櫃檯前猶豫的那幾秒，後面的人會直接看到；不給小費的觀光客會被服務生記住，下次去同一家店的服務品質會下降。中文母語者吃虧在於台灣沒有小費文化（少數例外），所以常把 10% 當成很多，但在美國 10% 會被解讀為不滿意。另一層不對稱是：這套規則從來沒有寫在菜單上，卻由服務生與其他客人共同執行，違規的懲罰是社交尷尬，而尷尬的成本由不熟悉規則的人承擔。",
  },
  {
    id: "n2-5",
    dimensionId: "d2",
    title: "催菜、換餐與軟化客訴",
    summary: "客訴的目標是讓事情被修好，而不是宣洩情緒；軟化過度與不足都會影響結果。",
    confusion: "high",
    phase: "p3",
    driverTags: [2, 3],
    oldParadigm:
      "台灣人遇到上錯菜或等太久，常選擇忍下來，或等到最後才小聲說不好意思，這個好像不是我的。美國的做法是當場、具體、帶解決方案地說出來：Excuse me, I ordered the salmon, not the chicken.。台灣人常犯的錯是把問題講得太模糊（This isn't right.），服務生會不知道要修什麼；或講得太客氣（I'm sorry to bother you, but maybe if it's not too much trouble），結果對方以為沒事。另一個極端是直接說 You got my order wrong，這會把焦點從解決變成指責。",
    disruptionMechanism:
      "客訴的機制是事實、影響、請求三段。事實：I ordered the salmon, but this is chicken.。影響：I'm allergic to chicken, so I can't eat this. 或 We have a flight to catch.。請求：Could you bring the salmon instead? 或 Could we get this moved up?。軟化的部分放在開頭與結尾：開頭用 Excuse me 或 I'm sorry to bother you，結尾用 Thanks so much 或 I appreciate it。中間要保持乾淨，不要加情緒詞。這個結構的原理是：服務生的工作是解決問題，你提供越多可行動的資訊，他越快能處理。語域上用 could 與 would，不要用 must 或 you should。",
    transitionRisk:
      "三個常見邊界。第一，把抱怨講成抱怨：This is taking forever 會讓服務生防衛，正確的做法是給可行動的資訊（We've been waiting forty minutes.）。第二，在錯誤的時機升級：小錯先找服務生，只有被忽略或處理不了時才找 manager。第三，換餐的權利：If the kitchen is out of it, could I get something else instead?，這句在缺料時特別有用。另一個邊界是道歉的用法：I'm sorry 在客訴裡要少用，因為它會被聽成你在認錯；需要同理時用 That's frustrating, I understand.。還要注意不要在桌邊大聲抱怨，周圍客人的眼神會讓服務生更難處理。",
    newOrder:
      "可靠的模型是：Excuse me 加事實加請求加感謝，四段一句話講完。例如 Excuse me, I ordered the salmon but this is chicken. Could I get the salmon instead? Thanks so much.。催菜的版本是 Hi, sorry to bother you, we've been waiting about forty minutes. Any chance our food is coming out soon?。需要升級時用 Could I speak with the manager, please?，這句話在美國是正常流程，不會被當成無理取鬧。判斷有沒有成功的訊號是：對方有沒有給你一個明確的時間或動作，而不是只有道歉。",
    powerGame:
      "客訴是一個資源分配的賽局，而語言能力決定你拿不拿得到。誰被預設？預設你能在不打斷服務流程的情況下，把問題說成可執行的請求。不會說的人會被系統性地忽略：服務生會先處理會開口的人，因為那個請求比較明確。中文母語者吃虧在於文化上傾向忍耐與避免衝突，把客訴視為找麻煩；但美國的服務業預設客人會回饋問題，不說反而讓你失去補救機會。代價是最直接的：食物冷掉、帳單多算、權益放棄，而且沒有人會知道你其實不滿意。",
  },

  /* ---------------- d3 購物退換與服務櫃檯 ---------------- */
  {
    id: "n3-1",
    dimensionId: "d3",
    title: "試穿、尺寸與「I'm just looking」",
    summary: "店員的第一句決定你要不要開始互動；I'm just looking 是把互動延後，不是拒絕。",
    confusion: "high",
    phase: "p1",
    driverTags: [5, 6],
    oldParadigm:
      "台灣服飾店的店員會主動上前問需要幫忙嗎，客人通常說我自己看看就結束。美國的店員問 How can I help you? 或 Let me know if you need anything.，很多台灣人會因為不知道怎麼回而愣住，或乾脆說 No. 然後走開。其實最自然的答案是 I'm just looking, thanks.——這句是整塊現成的語塊，母語者一天會講好幾次。另一個常見錯是把中文的我先看看翻成 I look first，這在英語裡沒有任何功能，店員會繼續問你。試穿也有腳本：Do you have this in a medium?、Can I try this on?、Where's the fitting room?",
    disruptionMechanism:
      "這句話的機制是把互動的責任轉回自己身上。店員的 How can I help you? 其實有三種功能：打招呼、測試你需要多少協助、以及確認你會不會拿走東西。回答 I'm just looking 是一個明確訊號：給我一點空間，但不要離開。它同時保留了店員的面子與你的自主權，因為它沒有拒絕服務，只是延後。試穿與尺寸的機制是用最小資訊換取下一個動作：Can I try this on? 只問一件事；Do you have this in a medium? 同時問了尺寸與庫存。語域上用 can 或 could 就夠，不需要 I would like to 這種完整句。",
    transitionRisk:
      "三個邊界。第一，I'm just looking 之後店員仍可能再問一次（尤其在精品店），這是流程不是糾纏，可以重複同一句或補一句 Thanks, I'll let you know.。第二，尺寸系統不同：美國女裝尺碼比亞洲大一到兩號，童裝與鞋碼也完全不同，最安全的是直接問 Do you have this in a size 8? 並準備好試穿。第三，試衣間的規則：有些店限制件數，會說 You can take up to six items.。另一個邊界是語氣：單獨一個 No 在美國會被聽成生氣，要說 No, thanks. 或 I'm just browsing.。試穿後不買完全可以，店員問 How did that work out? 時可以答 It didn't quite fit, thanks.",
    newOrder:
      "可靠的模型是三個語塊：I'm just looking, thanks.（瀏覽）、Do you have this in a medium?（找尺寸）、Can I try this on?（試穿）。離開時若店員問 How did everything work out?，可以答 It didn't quite fit, but thanks.。想請店員拿別的尺寸時，Could you grab a large for me? 比 Could you please help me to get one bigger size? 自然得多。判斷自己講對的訊號是：店員點頭然後給你空間，而不是繼續追問。",
    powerGame:
      "誰被預設？預設你知道店員的招呼只是一個訊號，而不是一個需要完整回答的問題。不會回應的人會被店員歸類為需要盯或語言不通的客人，於是被跟得更緊，反而更難自在瀏覽。中文母語者吃虧在於把 I'm just looking 視為拒絕，覺得說出口很失禮；但在美式零售腳本裡，這是標準答案，店員聽到反而會放鬆。另一層權力是：懂得用 Do you have this in a size 8? 的人會被當成有購買意願的客人，店員會主動幫你翻庫存；講不出尺寸的人只能自己翻，結果常常放棄。零售店的服務資源就是這樣分配的。",
  },
  {
    id: "n3-2",
    dimensionId: "d3",
    title: "折扣與會員話術（不議價）",
    summary: "美國零售幾乎不議價；把力氣放在折扣、會員與退換政策上才是有效路徑。",
    confusion: "high",
    phase: "p2",
    driverTags: [1, 6, 3],
    oldParadigm:
      "台灣人買東西會自然地問可以便宜一點嗎，在夜市與小店甚至是一種社交儀式。搬到美國就會碰壁：店員會說 Our prices are fixed. 或 We don't do that here.，語氣通常還不錯，但事情就是不會發生。反覆議價反而會被當成不尊重店員的工作。台灣人另一個常見錯是把折扣問成 Can you give me a discount?，這句在美國等於直接要求店員違規。真正有效的路徑是問有沒有正在進行的活動：Are there any current promotions? 或 Is this on sale?",
    disruptionMechanism:
      "美國零售的價格機制是定價、促銷、會員三層，議價不在其中。店員的權限通常只有查促銷、查庫存、幫你湊免運或滿額、偶爾給員工折扣。因此有效的問句都是往這三層問：Is this on sale?、Do you have a student discount?、Is there a coupon code?、If I buy two, is there a discount?。會員話術的機制是用資料換價格：店員會說 Would you like to sign up for our rewards program?，功能是拿你的電話或 email 換未來折扣。回答可以是 Sure, sign me up. 或 No thanks, I'll pass.。語域上這些句子都用中性語域，重點在資訊而不是措辭。",
    transitionRisk:
      "三個邊界。第一，店員說 We don't do price matching here. 時不要繼續糾纏，可以改問 Do you have a price match policy at all?，或直接拿別家店的價格證明。第二，會員的代價：rewards program 常需要電話號碼，會收到大量簡訊；不想給可以說 I'd rather not, thanks.，這在美國完全可以。第三，折扣碼與結帳順序：很多折扣要在結帳時輸入，問 Is there a promo code I should use? 的時機是結帳前，不是刷卡後。另一個邊界是買一送一的表達：業界常講 BOGO，完整講法是 buy one, get one free。還要注意不議價不代表不能爭取，price match 與軍人、學生、長者折扣都是合法路徑。",
    newOrder:
      "可靠的模型是把議價換成找政策：先問 Is this on sale?，再問 Do you have any current promotions?，最後問 Is there a price match policy?。會員的處理是 Sure, sign me up. 或 I'd rather not, thanks. 兩句都是標準答案。當店員說 There's nothing I can do.，通常是真的（權限問題），此時最有效的下一步是 Could I speak with a manager? 或改走退換貨政策。判斷有沒有效率的訊號是：店員有沒有開始查系統；只要他開始查，就代表你問到了對的層級。",
    powerGame:
      "議價在台灣是拉近關係的互動，在美國卻是對店員權限的挑戰。誰被預設？預設你知道價格是固定的、促銷是公開的、會員是自願的。不懂的人會在櫃檯前浪費雙方的時間，甚至被貼上難搞的標籤，而這個標籤會影響店員之後對你的配合度。中文母語者吃虧在於把議價視為消費者的權利與社交熱鬧，但美式零售把議價視為不專業的行為。真正的權力落差在另一處：知道可以問 price match、可以問學生折扣、可以在結帳前要求用折扣碼的人，實際支付的價格比不知道的人低得多，而這些資訊從來不會主動出現在價牌上。",
  },
  {
    id: "n3-3",
    dimensionId: "d3",
    title: "退換貨與收據",
    summary: "退換貨是一場以政策為武器的談判；收據、期限與包裝狀態決定你的勝率。",
    confusion: "critical",
    phase: "p2",
    driverTags: [3, 2],
    oldParadigm:
      "台灣人買錯東西常想算了或送人，因為退貨感覺像在為難店員。美國的退換貨是常態，店員每天處理十幾件，不會對你有任何情緒。台灣人常犯的錯是把退貨講成請求：Could you please help me return this?，這聽起來像在求情；也常把我要退貨翻成 I want to return this. 再加上一長串解釋。其實最有效的開場是 Hi, I'd like to return this.，然後等對方問收據。另一個常見誤區是不知道沒有收據也能退（多數店家可以查付款卡或改給 store credit）。",
    disruptionMechanism:
      "退換貨的機制是政策、證據、期限三件事。關鍵變數是：有沒有收據（with receipt / without receipt）、購買時間（within 30 days / 90 days）、商品狀態（unopened、with tags）。店員的問句幾乎固定：Do you have your receipt?、Do you have the card you used?、Do you want a refund or store credit?，這三句的順序就是流程。第一句決定要不要查交易紀錄，第二句決定退款方式，第三句決定你拿回多少。Refund 回到原付款方式，store credit 通常是店內額度且可能有小額獎勵。語域上 I'd like to return this. 是標準句，不要加 I'm sorry，也不要加長篇理由。",
    transitionRisk:
      "三個關鍵邊界。第一，期限：過了 30 天通常只能換貨或拿 store credit，而且店員不會主動告訴你還有別的選項，要自己問 What are my options?。第二，沒有收據：可以說 I don't have the receipt, but I paid with this card.，很多店家查得到。第三，特價品與最終銷售：final sale 的商品通常不能退，買之前先問 Is this final sale?。另一個邊界是網購退貨：return label 與 restocking fee 是常見條款，問 Is there a restocking fee? 不會冒犯。換貨的表達是 I'd like to exchange this for a different size.，比 I want to change this 清楚得多。退款通常要三到五個工作天才會入帳，問 How long will the refund take? 是正常問題。",
    newOrder:
      "可靠的模型是三句：Hi, I'd like to return this.、回答 receipt 與 card 的問題、選 refund 或 store credit。當你不知道自己的權利時，用 What are my options? 這句萬用問句，它會讓店員把政策講出來。不要用 I'm sorry 開頭，因為退貨不是錯誤。判斷勝率的訊號是：商品還在期限內、有收據或有付款卡片、吊牌還在；三者都在幾乎沒有爭議，缺一項就用 What are my options? 把談判拉回政策面。",
    powerGame:
      "退換貨政策是美國消費者少數明文保障的權利，但保障的觸發條件是你會用。誰被預設？預設你讀過收據背面的條款、知道期限、知道 refund 與 store credit 的差別。不會問的人常常在期限內放棄，或被動接受 store credit，而 store credit 實際上把錢鎖回店裡。中文母語者吃虧在於文化上把退貨視為麻煩別人，加上怕英文講不清楚被拒絕，於是直接放棄；這個放棄的成本是實質的金錢損失。另一層權力是店員有權限範圍、經理有更大權限，知道什麼時候該問 Could I speak with a manager? 的人拿回的錢通常更多。",
  },
  {
    id: "n3-4",
    dimensionId: "d3",
    title: "排隊、插隊與個人空間",
    summary: "排隊與個人空間是美國最不說出口、卻最被嚴格執行的規則。",
    confusion: "paradigm",
    phase: "p3",
    driverTags: [6, 2],
    oldParadigm:
      "台灣人對排隊的直覺是跟著大家排，對空間的直覺是人多就擠一點。美國的規則更嚴格也更沉默：有人會在你後面留一個人的距離；在櫃檯前等待時，前一個人沒離開你不會往前站。台灣人常見的失誤有兩個：一是在排隊時貼得太近，會讓對方明顯不安；二是被插隊時不知道怎麼開口，常選擇忍氣吞聲。另一個常見錯是把中文的借過直接翻成 Excuse me, I'm passing.，聽起來像在宣布而不是請求。",
    disruptionMechanism:
      "排隊的機制是一條看不見的線。美國的隊列通常從櫃檯前延伸到店外，人們靠距離與視線確認誰在誰後面，而不是靠明顯的隊形。因此移動時要跟著前面的人走，不要自己判斷這裡還有空位。個人空間的機制是大約一臂半的舒適距離：超市結帳時後面的人會留出約一到一點五公尺，電梯裡則會分散站到四角。被侵入空間時美國人通常不說話，而是後退或轉身；如果對方沒退才會開口，這時最有效的句子是 Oh, sorry, I think the line starts back there.。這類干預用輕聲、中性語氣，重點是給對方一個台階。",
    transitionRisk:
      "幾個邊界。第一，插隊的處理：不要說 You cut in line.，這會立刻升級成衝突；標準做法是假設對方不知道：Sorry, I think the line ends back there.。第二，櫃檯的等待距離：結帳櫃檯前通常會留一條線（地板標示或一個身位），越線會被當成冒犯。第三，電梯與電扶梯：電扶梯要靠右站（stand right, walk left），這在美國大城市是硬規則。另一個邊界是餐廳候位：要跟服務生報到，不是自己排。還要注意服務窗口：前面的人還在講話時不要插嘴，等他轉身再上前。",
    newOrder:
      "可靠的模型是三句：被插隊時說 Sorry, I think the line ends back there.；需要借過時說 Excuse me, could I squeeze through?；在擁擠處讓位時說 Sorry about that.。空間的判斷準則是：把手臂伸直還碰不到前面的人就算安全。排隊的判斷準則是跟著前面那個人的移動，而不是跟著自己的直覺。當你發現自己站錯位置（剛進店時很常見），最簡單的補救是問 Is this the end of the line?——這句話在美國非常自然，而且會讓你立刻拿到正確資訊。",
    powerGame:
      "排隊與空間是美國社會最隱形的階級標記。誰被預設？預設你從小被教過這條看不見的線，而這條線的執行者不是店員而是旁邊的陌生人。踩線的人會被投射目光、被小聲抱怨，甚至被公開糾正，而這些糾正通常不會解釋規則，只會讓你更難堪。中文母語者吃虧在於台灣的公共空間密度高、容忍度也高，於是把貼近當成自然；同時因為不熟悉干預句型，遇到被插隊時只能沉默。代價是雙向的：你被貼上不懂規矩的標籤，也失去爭取自己位置的語言工具。",
  },
  {
    id: "n3-5",
    dimensionId: "d3",
    title: "「How can I help you?」背後的腳本",
    summary: "這句話不是問題而是一個流程入口；知道接下來會發生什麼，就能少走冤枉路。",
    confusion: "high",
    phase: "p3",
    driverTags: [1, 6],
    oldParadigm:
      "台灣人聽到店員說 How can I help you? 常會愣一下，然後回答 I'm fine, thank you.——這是直接把中文的不用，謝謝搬過來，在美國會讓店員困惑，因為你等於沒回答問題。另一個常見反應是開始解釋自己要買什麼，結果講了三十秒還沒講到重點。美國店員問這句話時，其實已經在心裡跑一個流程：確認你有沒有目標、要不要推薦、以及你會不會需要結帳協助。回答只要對應其中一格就好。",
    disruptionMechanism:
      "這句話的機制是路由。店員用它把你的需求分到三條路：明確購買（I'm looking for a coffee maker.）、瀏覽（I'm just looking, thanks.）、以及需要建議（I'm not sure what I need, actually.）。第一條路會立刻進入庫存與規格，第二條路會讓店員退開但保持可用，第三條路會讓店員開始問你的使用情境（Who's it for? How often will you use it?）。三條路的差別不在禮貌，而在效率。另一個機制是店員的時間預算：多數零售店員的目標是讓你順利完成交易，不是陪你聊天，所以回答越具體，你得到協助越快。語域上 I'm looking for 是最穩定的中性句。",
    transitionRisk:
      "幾個邊界。第一，I'm fine, thank you. 的問題：它回答的是你好嗎而不是你需要什麼，店員會再問一次或直接走開。第二，講太長：把整個需求講成一段故事，店員會抓不到關鍵詞。第三，錯過第二個入口：店員說 Let me know if you need anything. 之後，其實歡迎你隨時回頭問，這是多數台灣人不知道的。另一個邊界是線上客服：chat 的第一句常是 Hi, how can I help you today?，這時用一句話講清楚問題（I need to return an order, but the return window has closed.）比先寒暄有效得多。還要注意店員說 I'll be right back with that. 之後常要等一兩分鐘，不要以為被忽略。",
    newOrder:
      "可靠的模型是把這句話當成三選一：I'm looking for X.、I'm just looking, thanks.、I'm not sure what I need.。想找特定商品時補上規格可以省一輪問答：I'm looking for a coffee maker, something for a small kitchen.。需要推薦時，給店員一個判斷依據：It's a gift for my dad, he drinks two cups a day.。判斷有沒有走對路的訊號是：店員有沒有開始問規格或帶你去看東西；如果他只是說 Okay, let me know.，通常代表你選到了瀏覽那一格。",
    powerGame:
      "這句話是服務業的權力入口：它決定接下來幾分鐘的資源怎麼分配。誰被預設？預設你會用一句話說出需求，並且知道店員的時間是有限的。回答模糊的人會被歸類為還沒決定，於是被放著；回答錯格的人（例如說 I'm fine）會被當成不需要服務。中文母語者吃虧在於中文的招呼回應（不用、謝謝）是禮貌，但美式腳本要的是資訊；兩者的錯位會直接轉成服務品質的差距。另一層權力是：懂得用 I'm looking for 的人會被當成有明確意圖的客人，店員會主動幫你找；不會說的人只能在店裡自己繞，時間成本完全由自己承擔。",
  },

  /* ---------------- d4 問路交通與出行 ---------------- */
  {
    id: "n4-1",
    dimensionId: "d4",
    title: "問路開場與確認",
    summary: "問路的成敗在開場與複誦；美國人給的方向通常很短，而且預設你會再確認一次。",
    confusion: "high",
    phase: "p1",
    driverTags: [2, 5],
    oldParadigm:
      "台灣人問路常直接說請問捷運站怎麼走，甚至只說捷運站？。美國的問路有一個固定開場：先道歉打斷，再說要去哪裡，最後補一句原因。台灣人常犯的錯是把中文的請問翻成 Please ask.，或用 How to go to the subway?（這是錯的語法）。正確的開場是 Excuse me, how do I get to the subway station? 或 Excuse me, sorry to bother you, do you know where the nearest pharmacy is?。另一個常見錯是問完就走，沒有複誦確認。",
    disruptionMechanism:
      "問路的機制是打斷的合法性加上資訊槽。Excuse me 的功能是取得注意力，同時承認你打斷了對方；接著要給兩個資訊：你要去哪（目標）、以及你用什麼方式（走路、開車、搭車）。美國人給的方向通常是相對的、簡短的，而且會用街名與地標；因此最有效的第二句是複誦：So I walk two blocks north, then turn left on Main Street, right?。這個複誦有兩個作用：讓對方糾正你，也讓對方覺得你有在聽。語域上對陌生人用中性偏正式，不用太多縮寫。",
    transitionRisk:
      "幾個邊界。第一，選錯對象：在紐約問路人通常沒問題，但在住宅區問正在講電話的人會被忽略。第二，時間預算：美國人給方向常只有十秒，不會帶你走；聽不懂不要硬記，改問 Can you show me on the map? 或 Is there an easier landmark?。第三，複誦的陷阱：只複誦最後一句會出錯，要複誦完整路徑。另一個邊界是聽不懂時的補救：Sorry, I'm not from around here, could you say that one more time?，這句幾乎會讓對方自動放慢語速。還要注意不要說 I don't understand English，這會讓對方改用極簡句子，反而更難懂。",
    newOrder:
      "可靠的模型是四步：Excuse me 取得注意、說目標（how do I get to X?）、說方式（walking / driving）、複誦確認（So I go two blocks, turn left at the bank, right?）。聽不懂時用兩個工具：Could you repeat that? 與 Could you show me on my phone?。當你真的迷路時，最省時間的做法是走進店家問櫃檯，而不是問路人，因為店員有責任回答，而且通常知道附近的地標。判斷問成功的訊號是：對方有沒有說 Yeah, exactly.——那代表你的複誦是對的。",
    powerGame:
      "問路是陌生人互動裡少數請求成本很低的場景，但也因此最容易暴露語言能力。誰被預設？預設你能聽懂一次性的、口語的、充滿縮寫的方向說明。聽不懂的人會被貼上觀光客標籤，而這個標籤會讓對方的耐心下降，因為他會預期你聽不懂。中文母語者吃虧在於兩點：一是英文問句的語序常錯（How to go），二是沒有複誦的習慣，於是拿到方向卻走錯。另一層權力是：會問 Can you show me on the map? 的人把資訊從聽覺轉成視覺，等於自己創造第二條理解通道；不會問的人只能靠聽力硬撐，而聽力正是非母語者最弱的一環。",
  },
  {
    id: "n4-2",
    dimensionId: "d4",
    title: "方向詞與街區概念",
    summary: "美國的方向系統靠街區、地標與方位；學會這三層，問路與聽路都會變簡單。",
    confusion: "critical",
    phase: "p2",
    driverTags: [5, 1],
    oldParadigm:
      "台灣人描述位置習慣用在某某路口、某某餐廳旁邊，這在美國也適用，但美國人更常用街區（block）與方位（north、south）。台灣人常犯的錯是把下一個路口翻成 next intersection（可以，但美國人更常說 next block 或 the next light），或把對面翻成 opposite side（聽起來像在講相對論）。正確的講法是 across the street 或 on the other side of the street。另一個錯是搞混 turn left at the light（在紅綠燈處左轉）與 turn left on Main（轉進 Main 街）——前者是位置，後者是街名。",
    disruptionMechanism:
      "方向系統有三層。第一層是街區：block 是兩個路口之間的一段，兩條街之間的距離就是 one block，美國人會說 It's about three blocks that way.。第二層是方位與街道：Go north on 5th Avenue, then turn right on Pine Street.，方位詞是固定的，不要翻成 go up 或 go forward。第三層是地標與距離：It's next to the Chase Bank、It's across from the library、It's about a five-minute walk.。機制上母語者用最近的地標、距離、方向這三個零件組裝，而不用連續座標。另一個關鍵是介系詞：on the corner of 5th and Pine（在轉角）、at the intersection、across from（對面）、next to（隔壁）、behind（在後面）。",
    transitionRisk:
      "幾個常見邊界。第一，block 的長度不固定：曼哈頓的 block 約八十公尺，郊區可能兩百公尺以上，所以 three blocks 在不同城市意義不同。第二，方向詞的陷阱：Go north 在曼哈頓常被講成 Go uptown，換城市就不適用。第三，at 與 onto 的差別：turn right at the traffic light（在一個點轉）與 turn right onto Main Street（轉進一條街）。另一個邊界是高速公路：take I-95 north 與 get on the freeway 的說法與市區完全不同。還有里程：It's about a mile away 對台灣人很難直覺，可以先記住一英里約一點六公里，或直接問 How long does it take to walk there?",
    newOrder:
      "可靠的模型是三層零件：距離（two blocks、five-minute walk）、方向（north、left、across from）、地標（next to the bank、at the corner of 5th and Pine）。組裝起來就是 It's two blocks north, on the left, next to the Chase Bank.。聽不懂方向時，最有效的兩個補救是 Is it walking distance? 與 Which side of the street?。心裡的地圖要建立三個錨點：street name、landmark、direction。判斷自己有沒有聽懂的訊號是：你能不能用自己的話複誦一次。",
    powerGame:
      "方向詞是移民與觀光客最常被低估的門檻。誰被預設？預設你對英里、block、方位詞有直覺，而這些直覺來自從小在這個地理系統裡生活。不熟悉的人會被計程車司機繞路、被導航搞混，甚至在緊急狀況下說不清楚自己的位置。中文母語者吃虧在於台灣的地址系統（路、段、巷、弄）與美國的街區系統完全不同；把中文的巷翻成 alley 其實是錯的（alley 通常指後巷），而段根本沒有對應詞。更深的一層是：能說清楚自己位置的人（I'm at the corner of 5th and Pine, next to the blue door.）在緊急事件中能更快拿到協助，而講不清楚的人會在關鍵的幾分鐘裡被多問好幾輪。",
  },
  {
    id: "n4-3",
    dimensionId: "d4",
    title: "搭車、Uber 與司機對話",
    summary: "與司機的對話是短、鬆、低風險的互動；知道該講什麼與不必講什麼就能自在。",
    confusion: "high",
    phase: "p2",
    driverTags: [6, 4],
    oldParadigm:
      "台灣人搭計程車會說到台北車站，然後全程沉默。美國的 Uber 司機常會開頭問一句 How's your day going? 或 You from around here?，很多台灣人會愣住或只回答一個字，然後整段車程變得尷尬。另一個常見錯是把目的地講成句子（I want to go to the airport.），其實 app 已經有地址，你只要說 Hi, thanks for picking me up. 或確認一句 The address is on the app, right? 即可。上車與下車也有腳本：上車打招呼、下車說 Thanks, have a good one.",
    disruptionMechanism:
      "與司機對話的機制是低義務的社交。司機的問句有三種：招呼型（How's it going?，標準答案兩秒）、好奇型（Where are you from?，可以短答）、以及服務型（Do you want the AC on?、Mind if I take the highway?）。三種的回應深度不同：招呼型不需要資訊，好奇型給一個句子，服務型要明確回答。另一個機制是沉默的合法性：司機不會因為你沉默而生氣，但全程一個字都不說會被歸類為不好相處。語域上用口語（yeah、sure、no problem）最自然，正式句反而奇怪。結尾的萬用句是 Thanks, have a good one.",
    transitionRisk:
      "幾個邊界。第一，Where are you from? 的陷阱：這句在美國多半是好奇，但回答一個地名後對方可能會問更多，要準備好一句收尾（I'm from Taiwan, been here a few years.）。第二，宗教與政治：司機偶爾會開啟這類話題，最安全的回應是 I'm not really into that. 或 Yeah, it's a lot.，不要深入。第三，車內的服務請求：Could you turn the AC up a little? 或 Would you mind taking the highway? 都很正常。另一個邊界是小費：Uber 預設不強制小費，但 app 上可以給；計程車則常見 10% 到 15%。還要注意安全相關的句子：Can I get off here?、Could you pull over?，這兩句要能脫口而出。",
    newOrder:
      "可靠的模型是三句：上車 Hi, thanks for picking me up.、車中視情況回答（Good, how about you? / I'm from Taiwan, been here a few years.）、下車 Thanks, have a good one.。不想聊天時，最自然的處理是戴上耳機或說 I'm going to catch some rest, thanks.，這在美國是完全可接受的界線宣告。服務請求用 Could you 或 Would you mind 開頭的問句，不要用 You must 開頭的句子。判斷互動成功的訊號是：對方有沒有再回你一句話；如果沒有，通常是你答得太短。",
    powerGame:
      "司機對話是移民最容易獲得被當自己人感覺的場景，也是最容易被貼標籤的場景。誰被預設？預設你能應付這套低義務社交，而這套社交是美國服務業的潤滑劑。不回應的人不會被處罰，但會被默默歸類為冷淡的外國人，而這個印象會影響司機對你的服務意願（例如繞路或選錯路線）。中文母語者吃虧在於中文的陌生人互動本來就比較沉默（尤其對長輩或服務人員），把這個沉默搬過去就變成失禮。另一層權力是：會用 Could you pull over? 或 Can I get off here? 的人，在安全事件中握有主動權；講不出來的人只能等司機決定。",
  },
  {
    id: "n4-4",
    dimensionId: "d4",
    title: "機場、登機與安檢",
    summary: "機場是腳本最長、權力最集中的場景；講錯一句就可能被帶到另一條隊伍。",
    confusion: "critical",
    phase: "p2",
    driverTags: [6, 3],
    oldParadigm:
      "台灣人出國的經驗多半是跟團或走固定路線，於是把機場當成照著指標走的地方。美國機場的流程是靠對話驅動的：安檢官會問一連串問題，登機口人員會廣播改 gate，地勤會問要不要托運行李。台灣人常犯的錯是把安檢的問題當成聊天，回答太長；或聽到 Do you have anything to declare? 時說 No, I have nothing. 卻忘了自己帶了食物。另一個常見錯是把轉機講成 transfer，正確說法是 connecting flight。",
    disruptionMechanism:
      "機場的機制是一連串被授權的問句。安檢的標準問句包含：Do you have any liquids over 3.4 ounces?、Are you carrying any knives or weapons?、Did you pack your bag yourself?、Has anyone had access to your bag?。這四句的答案幾乎都是固定的：沒帶液體、沒武器、自己打包、沒人碰過。關鍵是回答要短、要明確，不要加解釋。登機的機制是廣播與 gate 變動：航空公司常分組登機（Group 1 到 9），聽到自己的組別再上前；gate 改動通常只在螢幕與 app 上顯示，不會有人通知你。語域上對安檢官用完整句加禮貌詞就夠。",
    transitionRisk:
      "幾個高風險邊界。第一，開玩笑：安檢時不要說任何關於武器或炸彈的笑話，這在美國會被立刻帶走。第二，申報：食物、植物、超過限額的現金都要申報，說 I have some snacks, should I declare them? 比隱瞞安全。第三，液體規則：隨身行李的液體要在 3.4 盎司（約一百毫升）以下並放在透明袋裡，托運行李的規則不同。另一個邊界是入境：海關會問 How long are you staying? 與 What's the purpose of your trip?，答案要與實際行程一致，不要講成模糊說法。還要注意肢體動作：安檢時不要突然伸手，雙手保持可見。",
    newOrder:
      "可靠的模型是三組固定答案。安檢：No liquids over 3.4 ounces.、No weapons.、Yes, I packed it myself.、No, nobody else touched it.。登機：聽組別、看螢幕確認 gate、準備好 boarding pass 與 ID。入境：I'm staying for two weeks.、I'm here for a conference.、I'm staying at a hotel downtown.。當你聽不懂時，最安全的一句是 Sorry, could you repeat that?，比亂回答好得多。判斷流程是否順利的訊號是：官員有沒有把護照還給你並說 Welcome to the United States.",
    powerGame:
      "機場是國家權力最直接作用在語言上的場景。誰被預設？預設你能聽懂被授權者的問句，並且用短句回答。不懂的人會被帶到 secondary inspection，代價是時間、焦慮與可能被拒絕入境。中文母語者吃虧在於：一是把安檢問句當成聊天而回答過長，反而引起懷疑；二是英文聽力在有壓力時會下降，卻不敢要求重複。另一層權力是語氣的雙重標準：同樣一句話，母語者講出來是正常，非母語者講出來可能被解讀為緊張或隱瞞。知道回答要短、不要開玩笑、不確定就問這三條規則，能把風險降到最低。",
  },
  {
    id: "n4-5",
    dimensionId: "d4",
    title: "遲到、誤點與道歉",
    summary: "遲到與誤點的處理是一套固定公式；美國人看的不是你有沒有錯，而是你有沒有通知。",
    confusion: "high",
    phase: "p3",
    driverTags: [2, 5],
    oldParadigm:
      "台灣人遲到時常說不好意思我遲到了，然後開始解釋原因（塞車、找不到路）。美國的處理方式是把通知放在道歉之前：先傳訊息說 I'm running about ten minutes behind, so sorry.，見面時再說一句 Sorry to keep you waiting.。台灣人常犯的錯是遲到二十分鐘卻完全沒通知（這在美國是嚴重失禮），或是道歉時講一長串原因，讓對方還要反過來安慰你。另一個常見錯是把中文的不好意思翻成 I'm sorry about that. 用在所有場合，結果連沒犯錯的時候也在道歉。",
    disruptionMechanism:
      "遲到處理的機制是時間預期管理。有效的訊息包含三個零件：目前的狀態（I'm running late）、預估的延遲量（about fifteen minutes）、以及一個動作（Should I still come? / Could we move to 3:30?）。這三個零件讓對方可以調整計畫，這才是道歉的真正功能。見面時的道歉只要一句 Sorry to keep you waiting.，然後立刻進入正題，不要重複道歉。誤點的處理（班機、火車）則是多一個零件：主動查替代方案並提出來。語域上訊息用口語（running behind、so sorry），見面用中性句。",
    transitionRisk:
      "幾個邊界。第一，預估要保守：說十分鐘卻遲到二十五分鐘，比一開始就說二十分鐘更糟。第二，不要過度道歉：連續說三次 I'm so sorry 會讓對方不舒服，反而變成要照顧你的情緒。第三，區分遲到與取消：取消要早、要有替代時間（I'm so sorry, something came up. Could we move it to Thursday?）。另一個邊界是工作場合：美國同事通常會說 No worries. 或 It's all good.，但這不代表完全沒事，最好補一句 I'll make it up by finishing the draft today.。還要注意誤點的說法：My flight got delayed. 與 My flight was cancelled. 對應的處理流程完全不同。",
    newOrder:
      "可靠的模型是兩階段。事前：I'm running about ten minutes behind, so sorry. I'll be there as soon as I can.。事後：Sorry to keep you waiting.，然後直接開始。誤點版本：My flight got delayed by two hours. I just landed, can we still meet at 4?。取消版本：I'm so sorry, something came up at work. Could we move it to Thursday at 3?。判斷處理是否得體的訊號是：對方有沒有說 No worries 或 Sounds good；如果對方只回 Okay.，通常代表你造成了一些不便。",
    powerGame:
      "遲到的成本由誰承擔，取決於你有沒有通知。誰被預設？預設你會主動告知，而且預設你有能力估算自己的時間。不通知的人會被解讀為不尊重對方的時間，這在美國比遲到本身更嚴重。中文母語者吃虧在兩點：一是台灣的遲到容忍度較高（尤其朋友之間），二是道歉時習慣解釋原因，結果把焦點從對方的時間轉回自己的處境。另一層權力是：在職場，遲到與誤點會被記錄，而道歉的品質會影響主管對你的信任度。知道先通知、估時間、給選項這三件事，比說一百句 I'm sorry 更有用。",
  },

  /* ---------------- d5 醫療藥局與看診 ---------------- */
  {
    id: "n5-1",
    dimensionId: "d5",
    title: "預約掛號與保險",
    summary: "預約與保險是美國醫療的兩道門檻；講不清楚的代價是延誤與帳單。",
    confusion: "critical",
    phase: "p1",
    driverTags: [6, 1],
    oldParadigm:
      "台灣人看診的直覺是去診所、掛號、看醫生、付錢。美國的流程多三層：先確認醫生是否收你的保險（in-network）、再預約時間、最後才報到。台灣人常犯的錯是直接說 I want to see a doctor.，這句在美國的醫療體系裡等於沒有資訊；正確的問法是 I'd like to make an appointment with Dr. Smith for a checkup.。另一個高頻錯是保險用語：把健保翻成 health insurance 是對的，但不知道要問 Are you in-network with my insurance?，結果收到一張天價帳單。也不熟悉 copay（掛號自付額）與 deductible（自付額門檻）這兩個詞。",
    disruptionMechanism:
      "預約的機制是三個資訊槽：看什麼（reason for visit）、多急（how soon）、用什麼保險（insurance）。櫃檯的標準問句是 What's the reason for your visit?、Do you have insurance?、Is this your first time with us?。回答要具體：I've had a sore throat and fever for three days.。保險的機制則是 in-network 與 out-of-network：網內醫生有協議價，網外會貴很多。關鍵句是 Is Dr. Smith in-network with my plan? 與 What will my copay be?。另一個機制是 referral：有些保險要求先由家庭醫生（primary care physician）轉診才能看專科。語域上醫療櫃檯屬於中性偏正式，用完整句加 please 就夠。",
    transitionRisk:
      "幾個高風險邊界。第一，症狀描述不要太模糊：說 I feel bad 會讓櫃檯不知道該排多快；給時間與症狀（for three days、with a fever）才會被優先處理。第二，急症不要預約：胸痛、呼吸困難、大量出血要直接去急診或打 911。第三，保險的隱藏成本：deductible 沒付滿前可能要全額自費，問 How much will this cost me? 是完全正常的。另一個邊界是 new patient 與 established patient：初診通常要填很多表，並且要提早十五分鐘到。還要注意語言服務：美國醫院依法要提供口譯，可以說 I'd like an interpreter, please.，這句非常重要，而且不需要付費。",
    newOrder:
      "可靠的模型是三句：I'd like to make an appointment for a checkup.、My insurance is with Blue Cross. Is the doctor in-network?、What's my copay going to be?。報到時：Hi, I have an appointment at 2:30 with Dr. Smith. My name is Lin.。需要口譯時：I'd like an interpreter, please.。判斷流程是否順利的訊號是：櫃檯有沒有確認你的保險並告訴你自付額；如果對方說 We'll bill you later.，通常代表保險資訊還沒查清楚。",
    powerGame:
      "美國醫療的權力結構把資訊成本轉嫁給病人。誰被預設？預設你能讀懂保險條款、知道 in-network 的差別、知道該問什麼。不懂的人會被排到較晚的時間、收到較貴的帳單，而且幾乎沒有補救機會。中文母語者吃虧在三層：一是不知道要主動問 in-network，二是聽不懂 copay 與 deductible 這些術語，三是不好意思要求口譯。代價是實質的：延誤的診斷與多付的錢。另一層權力是：知道可以要求口譯的人，能讓醫生聽到完整資訊；不知道的人只能用破碎的英文描述症狀，而破碎的描述會被當成較輕的病情。",
  },
  {
    id: "n5-2",
    dimensionId: "d5",
    title: "描述症狀與疼痛",
    summary: "症狀描述是一種結構化資訊；時間、位置、性質、強度四個維度決定醫生怎麼判斷。",
    confusion: "critical",
    phase: "p1",
    driverTags: [3, 5],
    oldParadigm:
      "台灣人描述不舒服常說我不舒服、這裡痛，然後等醫生問。美國醫生的問診流程是結構化的，會主動問一串問題：Where does it hurt?、How long has this been going on?、How bad is it on a scale of one to ten?、Does anything make it better or worse?。台灣人常犯的錯是回答太籠統（I feel sick.），或把痛一律講成 pain，不會區分 sharp（尖銳）、dull（鈍痛）、throbbing（抽痛）、burning（灼熱）。另一個常見錯是不會描述時間：把前天開始講成 two days ago，卻沒說是持續還是間斷。",
    disruptionMechanism:
      "症狀描述的機制是四個維度。位置：It's in my lower right abdomen.、It starts in my chest and goes to my left arm.。時間與模式：It started three days ago and it's been constant. 或 It comes and goes, mostly at night.。性質：sharp、dull、throbbing、burning、tight、pressure。強度：It's about a six out of ten.。還有兩個附帶維度：誘發與緩解（It gets worse when I breathe deeply; ibuprofen helps a little）與伴隨症狀（I've also had a fever and nausea）。這套結構的好處是可以逐項回答，不需要流利英文。另一個機制是疼痛量表：美國醫院普遍用 0 到 10，台灣人常講很痛，但醫生需要數字才能追蹤變化。",
    transitionRisk:
      "幾個關鍵邊界。第一，不要用中文的模糊量詞：很痛、有一點痛，在美國要換成數字（seven out of ten）。第二，疼痛的性質會影響診斷：sharp 與 dull 的臨床意義不同，不要全部講 pain。第三，不要誇大或縮小：說 ten out of ten 卻在看診時神色自若，會降低醫生的信任。另一個邊界是不確定怎麼說時的補救：It's hard to describe, but it feels like a tight band around my chest.，用比喻反而更清楚。還要注意慢性病的說法：I have high blood pressure and I take lisinopril.，藥名要講清楚，最好帶藥瓶或照片。語域上描述症狀用簡單句即可，不需要委婉。",
    newOrder:
      "可靠的模型是四句話：位置（It's in my lower back, on the right side.）、時間（It started about a week ago and it's getting worse.）、性質（It's a dull, constant ache.）、強度（I'd say a six out of ten.）。再加一句緩解或誘發（It hurts more when I bend over.）。如果記不住，先寫在紙上或手機備忘錄，看診時照著唸。判斷有沒有講清楚的訊號是：醫生有沒有開始問細節；如果他只是一直點頭，通常代表資訊還不夠。",
    powerGame:
      "症狀描述是醫病權力最不對稱的一刻。誰被預設？預設你能用結構化的方式描述自己的身體，而且預設你會主動說出關鍵資訊。不會描述的人會被當成症狀較輕、較不急，於是拿到較少的檢查與較短的看診時間。中文母語者吃虧在兩點：一是中文的疼痛描述偏模糊（這裡痛、悶悶的），二是英文的醫學詞彙不熟，於是只能用 I'm sick 這種沒有資訊的句子。代價由身體承擔。另一層權力是：會講 I'm also taking blood thinners 這種關鍵資訊的人，會直接改變醫生的處置；講不出來的人可能拿到危險的處方。",
  },
  {
    id: "n5-3",
    dimensionId: "d5",
    title: "藥局取藥與用藥指示",
    summary: "藥局是一個高度腳本化的場景；問對三句話就能安全地把藥帶回家。",
    confusion: "high",
    phase: "p2",
    driverTags: [5, 6],
    oldParadigm:
      "台灣人拿藥的經驗是在診所或藥局拿到一包一包的藥，藥袋上寫中文。美國的流程是：醫生把處方送到你指定的藥局，你到藥局報名字與生日，藥師會問你有沒有過敏、要不要藥物諮詢。台灣人常犯的錯是不知道要說 I need to pick up a prescription.，或者去了卻說 I'm here to buy medicine.（那是買成藥）。另一個高頻錯是看不懂用藥指示：Take one tablet by mouth twice daily with food.，裡面的 by mouth、twice daily、with food 是三個關鍵資訊。",
    disruptionMechanism:
      "藥局的機制是處方、驗證、交付、諮詢四步。報到句是 Hi, I'm here to pick up a prescription. My name is Lin, date of birth March 5th.。藥師的標準問句包含：Do you have any allergies?、Do you have any questions for the pharmacist?、Would you like to speak with the pharmacist?。用藥指示的固定詞：by mouth（口服）、twice daily（一天兩次）、with food（隨餐）、as needed（需要時）、before bedtime（睡前）、for 10 days（十天）。另一個機制是 refill：處方上會寫 refills 次數，用完要打電話請醫生重開，關鍵句是 How many refills do I have?。語域上藥局是中性語域，藥師通常願意慢慢解釋。",
    transitionRisk:
      "幾個邊界。第一，一定要問清楚三件事：怎麼吃（How do I take it?）、吃多久（How long do I take it?）、有什麼禁忌（What should I avoid?）。第二，過敏要主動講：I'm allergic to penicillin.，這句話可能救你一命。第三，藥名很難記：最好要求看藥瓶標籤，或問 Can you write the name down for me?。另一個邊界是保險與藥價：藥局常會說 Your insurance requires a prior authorization.，這代表醫生要另外送文件，可以問 How long will that take?。還要注意 generic 與 brand name：藥師常會問 Do you want the generic version?，這通常比較便宜。最後，剩餘的藥不要隨便停：Don't stop taking it without talking to your doctor.",
    newOrder:
      "可靠的模型是四句：I'm here to pick up a prescription.、My name is Lin, date of birth March 5th.、Can you tell me how to take this?、Are there any side effects I should watch for?。再加一句 How many refills do I have?。看不懂時直接說 Could you write the instructions down for me?，藥師一定會寫。判斷是否安全的訊號是：藥師有沒有把用法唸一遍並確認你了解；很多藥局會印出中文或西班牙文的說明，可以問 Do you have this in Chinese?",
    powerGame:
      "藥局是美國少數會主動提供語言服務的地方，但前提是你知道要問。誰被預設？預設你看得懂英文的用藥指示，而且預設你會主動提問。不問的人會帶著錯誤的劑量回家，代價由身體承擔。中文母語者吃虧在於用藥指示的固定詞（twice daily、with food）不在一般英語課本裡，而且很多人不知道可以要求中文說明。另一層權力是保險與藥價：知道可以問 Is there a generic version? 或 Can I pay out of pocket? 的人，往往能省下可觀的金額；不知道的人只能在櫃檯前被迫決定。",
  },
  {
    id: "n5-4",
    dimensionId: "d5",
    title: "醫囑與「Any questions?」",
    summary: "Any questions? 是一個被嚴重低估的機會；準備好三個問題比聽懂全部內容更重要。",
    confusion: "paradigm",
    phase: "p3",
    driverTags: [1, 3, 2],
    oldParadigm:
      "台灣人看診的習慣是醫生說什麼就照做，醫生問還有問題嗎時通常回答沒有。美國的看診流程則預設病人會問：醫生說完醫囑後會問 Any questions? 或 Do you have any questions for me?，這其實是一個標準化的收尾，不是客套。台灣人常犯的錯是回答 No, it's fine.，然後回家才發現不知道藥怎麼吃、不知道多久要回診、不知道什麼情況要馬上回來。另一個錯是把醫生的話當聖旨，不敢確認自己沒聽懂的部分。",
    disruptionMechanism:
      "Any questions? 的機制是把資訊責任轉回病人。醫生已經假設自己講清楚了，剩下的責任在你；這句話同時是醫生的時間邊界，你不問他就會結束看診。因此有效的做法是事先準備三個問題。看診結束時最值得問的三句是：What should I do if it gets worse?、When should I come back?、What are the red flags I should watch for?。這三句對應的是決策權：惡化時怎麼辦、什麼時候追蹤、哪些症狀代表危險。另一個機制是 teach-back：好病人會複誦醫囑，例如 So I take one pill in the morning and one at night, and I come back in two weeks, right?，這會讓醫生立刻糾正錯誤。",
    transitionRisk:
      "幾個邊界。第一，不要問太廣的問題：Can you explain everything? 會讓醫生不知從哪開始。第二，把症狀與問題寫下來：看診時間通常只有十到十五分鐘，記憶不可靠。第三，不要在最後一分鐘才提出最重要的問題，要在一開始就講（I have three questions I'd like to ask.）。另一個邊界是醫生說沒事但你覺得不對：這時可以說 I'm still concerned about it. Could we look into it?，或事後用 patient portal 留言。還要注意 second opinion：I'd like to get a second opinion. 在美國是完全正常的，不會得罪醫生。語域上問問題用中性句即可。",
    newOrder:
      "可靠的模型是先宣告、再問三題、最後複誦。開頭說 I have a few questions.，中間問 What should I do if it gets worse?、When should I come back?、What symptoms mean I should go to the ER?，最後複誦 So I take one pill twice a day with food and come back in two weeks, right?。聽不懂時不要裝懂，直接說 I'm not sure I follow, could you say that again in a different way?。判斷看診是否成功的訊號是：你能不能用自己的話把醫囑說一遍。",
    powerGame:
      "Any questions? 是醫療體系裡少數把權力交還給病人的節點，但只有準備好的人才拿得到。誰被預設？預設你會主動問、會複誦、會爭取。回答 No 的病人會被當成配合度高，於是得到更少的資訊與更少的追蹤。中文母語者吃虧在於文化上把提問視為質疑醫生權威，加上英文聽力在壓力下下降，於是就算沒聽懂也說 Yes。代價是回家後的用藥錯誤與延誤。另一層權力是：知道可以說 I'd like to get a second opinion. 的人，能在重大決策上保留選擇權；不知道的人只能接受第一個答案。",
  },
  {
    id: "n5-5",
    dimensionId: "d5",
    title: "急診與分級的現實",
    summary: "急診的分級不是先到先贏，而是依症狀排序；講清楚症狀才能讓自己被正確分類。",
    confusion: "critical",
    phase: "p4",
    driverTags: [6, 3],
    oldParadigm:
      "台灣人去急診的直覺是很嚴重就去急診，而且到了就會被看。美國的急診與台灣的急診室運作邏輯不同：到達後先做 triage（分級），依生命危險程度排序，不是先到先看。台灣人常犯的錯是到了急診卻用 I have a cold. 這種輕描淡寫的說法，結果在等候室坐四小時；另一個錯是不知道 urgent care 與 ER 的差別，把可以明天處理的問題送進急診，最後收到一張大帳單。還有一個關鍵差異：美國的 ER 依法不能因無力付費而拒絕病人，但帳單會照樣寄來。",
    disruptionMechanism:
      "急診的機制是 triage 分級：通常分一到五級，第一級是立即危及生命（胸痛、呼吸困難、中風徵兆、大出血），第五級是輕微問題（擦傷、輕度發燒）。護理師會用一組標準問句分類：What's your chief complaint?、When did it start?、Are you having trouble breathing?、Any chest pain?、Are you on any medications?。這裡的資訊品質直接決定你的分級：說 I have a fever and a stiff neck 與說 I don't feel well，會得到完全不同的處理速度。另一個機制是醫療網絡：urgent care 處理非危及生命的問題（扭傷、發燒、縫合），成本低很多；ER 處理真正的緊急狀況。語域上講清楚、講事實、不誇大也不縮小。",
    transitionRisk:
      "幾個關鍵邊界。第一，不要隱瞞：胸痛、呼吸困難、視力突然模糊、單側無力、嚴重過敏都要主動說，這些是分級的關鍵訊號。第二，不要誇大：說 I think I'm dying 卻在滑手機，會被降級並降低信任。第三，帶著資訊去：藥單、過敏史、保險卡。另一個邊界是語言：在 ER 一定要求口譯（I'd like an interpreter, please.），分診時的錯誤理解會直接影響分級。還要注意：ER 必須先穩定病人再談錢，所以不要因為怕貴而延誤就醫；但事後帳單可以談，可以問 about financial assistance 或 charity care。",
    newOrder:
      "可靠的模型是三件事。第一，先決定去哪：危及生命或無法判斷時去 ER 或打 911；確定不危及生命但今天要看就去 urgent care。第二，到達時講清楚：I've had chest pain for an hour and it's spreading to my left arm.，加上 I have high blood pressure and I take lisinopril.。第三，要求口譯與確認：I'd like an interpreter, please. 與 What happens next?。判斷分級是否正確的訊號是：護理師有沒有立刻帶你進去；如果沒有，可以補一句 My symptoms are getting worse.，這句話會觸發重新評估。",
    powerGame:
      "急診分級是醫療資源分配最赤裸的機制，而語言能力直接決定你被分配到哪一格。誰被預設？預設你能用英文講出 chief complaint，而且預設你會主動說出關鍵症狀。不會講的人會被分到較低的等級，於是在等候室待更久，而這個等待可能改變病情。中文母語者吃虧在於：一是不知道可以要求口譯，二是英文不好時容易用最簡單的詞（I feel bad），而這些詞在分診上幾乎沒有資訊量。另一層權力是經濟的：不知道 urgent care 與 ER 差別的人會多付十倍的錢，而不知道急診必須先救治的人可能會因為怕貴而延誤就醫。這一節的代價，是全書最直接、也最不可逆的一種。",
  },
]);
