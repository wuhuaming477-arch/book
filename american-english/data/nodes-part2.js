window.BOOK = window.BOOK || {};

/* 第 6–10 章：租房家居與鄰居 / 職場會議郵件與回饋 / 社交邀約婉拒與聚會 / 客服抱怨與解決問題 / 幽默諷刺與跨文化閒聊 */

window.BOOK.NODES = (window.BOOK.NODES || []).concat([
  /* ---------------- d6 租房家居與鄰居 ---------------- */
  {
    id: "n6-1",
    dimensionId: "d6",
    title: "看房與租約術語",
    summary: "美國租屋的資訊全寫在 listing 與合約的專有名詞裡，問對術語才拿得到答案。",
    confusion: "high",
    phase: "p1",
    driverTags: [5, 1],
    oldParadigm:
      "台灣人看房的第一句通常是 「How much is the rent?」，接著就不知道該問什麼，於是把租金當成全部成本。美國租屋的資訊密度遠高於此：listing 上會同時出現 security deposit、application fee、credit check、income requirement、lease term、utilities included、pet deposit、laundry in unit 這些欄位，每一個都會改變你實際要付的錢。台灣人常把 deposit 統稱為押金，卻分不清可退還的 security deposit 與不可退的 cleaning fee，也常把 lease 說成 contract，聽起來像在談商業合約而不是租屋。",
    disruptionMechanism:
      "這是一個「規格表語域」而不是日常對話語域：美國房東預設你會讀 listing，並用它作為協商的基準。listing 上的每一個詞都是一個預設值宣告——utilities included 代表水電瓦斯已含在租金裡，available now 代表可以馬上入住，move-in ready 代表不需要整修。對話中真正有效的問法是 「What's included in the rent?」 而不是 「How much?」，因為後者只會得到一個數字，前者會逼出整份規格。用字精準（security deposit 而非 deposit money、twelve-month lease 而非 contract）會讓對方把你歸類為懂規則的房客，回覆也會更完整。",
    transitionRisk:
      "最容易踩的坑是金額結構：美國租屋常要求 first and last month's rent 加上 security deposit，入住第一筆可能是三個月租金，台灣人常在簽約現場才發現現金不夠。另一個邊界是 application fee 不可退，就算沒租成也拿不回來；還有 income requirement 通常是月租金的三倍，沒有美國信用紀錄時會被要求 co-signer 或提高押金。最後，sublet 與 sublease 在很多城市是違法的，房東說不行時不要以為可以私下轉租。",
    newOrder:
      "可靠的做法是準備五句覆蓋八成資訊：Is this a twelve-month lease?、Are utilities included?、What's the security deposit?、Is there an application fee?、Do you allow pets? 把 listing 當成規格表逐欄核對，看房時用 「Does the unit come with a washer and dryer, or is there shared laundry?」 這種具體問句確認細節，並在 email 裡留下紀錄。術語本身不是目的，而是讓你在同一個資訊層級上跟房東對話。真正的差別在於你問的是一個數字還是一份規格：前者讓房東可以只回答一個數字，後者讓他必須交代完整的成本結構與附加條件。",
    powerGame:
      "租屋市場的語言預設了誰是「好房客」：有信用分數、收入達標、沒有寵物、願意簽長約。台灣人剛到美國沒有 credit history，於是常被要求 co-signer 或多付押金，而這些要求聽起來都像行政程序。房東用 income verification、credit check 這類中性詞，把階級篩選包裝成合規流程。不懂術語的人不是被歧視，而是被程序自然淘汰；懂得用 「I can provide a co-signer」 或 「I can prepay several months upfront」 的人，才拿得到談判位置。",
  },
  {
    id: "n6-2",
    dimensionId: "d6",
    title: "與房東室友協商",
    summary: "協商不是求情，而是把請求綁上對價；對室友則要把規則從人格移到機制。",
    confusion: "high",
    phase: "p2",
    driverTags: [3, 2],
    oldParadigm:
      "台灣人跟房東協商會說 「Can you give me a discount?」，期待對方念在人情上讓步。美國房東聽到這句會理解成「這個房客財務有問題」，因為租金是市場價，不是人情價。對室友更常見的錯是直接說 「You need to clean more」 或 「You never take out the trash」，這在美國室友關係裡等於人格指控，對方會防衛而不是配合。台灣人習慣用 「不好意思」 開頭，結果整句話的重量被自己先拿掉了。",
    disruptionMechanism:
      "美國的協商語域是「條件交換」：不是請求恩惠，而是提出對價。句型是 「Would you be open to X if I do Y?」，把讓步與籌碼綁在一起。對室友則是把規則從人格移到機制：用 「Could we set up a cleaning schedule?」 或 「Would you be down to split the chores?」 取代 「You're messy」。語用上，前者給對方一個可以答應的客觀方案，後者只給對方一個必須辯護的指控。這個差別決定對話會不會進入解決模式。",
    transitionRisk:
      "最大的風險是把請求講成抱怨。「You always leave dishes in the sink」 是人格攻擊；「The sink has been full for two days」 是事實陳述，兩者引發的反應完全不同。另一個邊界是時間點與媒介：美國人習慣用簡訊或 email 留下紀錄，口頭答應不算數，事後容易翻臉。還有 「no」 的處理方式：房東說 「The rent is firm」 之後再追問第二次，會被歸類為不尊重對方的底線。",
    newOrder:
      "新的操作原則是三段式：先給事實，再給選項，最後給期限。例如 「The heater has been out since Tuesday. Could we get it fixed by Friday, or should I call a repair service?」 對室友則用 I 開頭的陳述取代 you 開頭的指控：「I get stressed when the kitchen is messy at night. Could we agree that dishes go in the dishwasher before bed?」 籌碼要講出來：「I can commit to a longer lease if we can do $2,200.」 這套句型之所以有效，是因為它把對話從求情變成提案，讓對方要嘛接受條件，要嘛提出反條件，而不是用一句人情話把你打發掉。",
    powerGame:
      "房東與室友之間的權力差被語言掩蓋。房東握有 「The rent is firm」 的絕對權，室友之間則靠 house rules 這種看似中性的文件分攤責任。台灣人常用 「Sorry to bother you」 來軟化，結果被讀成沒自信或要求更多；美國人反而把清楚提出條件視為尊重。真正有籌碼的說法是 「Here's what I can offer」，而不是 「Could you please help me」。語氣客氣但條件明確的人，才會被當成對等的談判者。",
  },
  {
    id: "n6-3",
    dimensionId: "d6",
    title: "報修與催促",
    summary: "報修要寫成可派工的工單：現象、位置、時間、影響、進屋方式，缺一項就會被拖延。",
    confusion: "critical",
    phase: "p1",
    driverTags: [3, 5],
    oldParadigm:
      "台灣人報修最常見的說法是 「Sorry to bother you, the air conditioner is broken. Can you please fix it when you have time?」 這句在美國房東耳中充滿弱訊號：Sorry 讓嚴重性下降，broken 沒有說明現象，when you have time 直接授予對方無限期的拖延權。台灣人覺得自己已經很客氣了，房東卻把這封信放進低優先佇列，三週後才有人回覆。",
    disruptionMechanism:
      "報修的語用核心是把敘述轉成工單：現象（stopped working、leaking、no hot water）、位置（kitchen sink、unit 4B）、起始時間（since Monday）、影響（I can't shower、the floor is getting damaged）、進屋方式（I can be home after 5 p.m.、you're welcome to enter with 24 hours' notice）。關鍵句型是 「I'm writing to report」 與 「This is a health and safety issue」，前者把對話變成正式文件，後者把優先順序直接拉高。催促時用 「Following up on my email from Monday」 而不是 「Why haven't you replied?」 這五個部分缺任何一個，工單就會被退回來問問題，而每一次往返都會讓維修再延後幾天。",
    transitionRisk:
      "兩個常見錯誤：過度道歉會稀釋緊急性，過度模糊會讓對方有合法拖延的空間。另一個邊界是進入權限：美國租約通常要求房東提前 24 小時通知才能進屋，所以要主動說明 「You're welcome to enter with 24 hours' notice」 或 「I'm home after 5 p.m.」，否則會被回來問一堆行政問題，延誤維修。還有一個陷阱是 「I'll try to get someone out there」 這類回覆——它不是承諾，要追問具體日期。",
    newOrder:
      "可靠模板是：「The water heater stopped working on Monday. There's no hot water, so this is urgent. Could someone come take a look this week? I'm available after 5 p.m. and can provide access with 24 hours' notice. Please confirm you've received this.」 催促時保持事實語域，把日期寫清楚，並在每次回覆後保存副本。當對方說 「We'll look into it」，回一句 「Could you give me a date?」 把模糊承諾釘成具體承諾。會寫工單的人不見得比較會吵，只是比較不會讓事情留有模糊地帶；模糊地帶才是拖延真正發生的位置。",
    powerGame:
      "這裡的權力不對稱是制度性的：美國各州都有 habitability（居住適宜性）的要求，房東有維修義務，但台灣人不熟悉這個詞，於是不敢升級。房客真正的籌碼是文件：照片、email、日期。會寫 「This has been an issue since March 3」 的人會被當成難纏的房客，但也只有這種人會被認真處理。不懂這個遊戲的人，問題會被默默拖過整個冬天，最後還被要求自己付維修費。",
  },
  {
    id: "n6-4",
    dimensionId: "d6",
    title: "鄰居噪音與社區規則",
    summary: "噪音處理有三層：口頭講一次、寫給管理、報非緊急警察，順序錯了就會被貼標籤。",
    confusion: "high",
    phase: "p2",
    driverTags: [2, 6],
    oldParadigm:
      "台灣人面對鄰居噪音通常選擇忍，或寫紙條委婉提醒：「Sorry, could you please keep it down a little?」 這句在美國公寓的效果很弱：紙條容易累積敵意，而 a little 又把問題說小，對方會覺得只是小事。另一種常見反應是直接報警，結果被房東與鄰居都視為難相處，之後的相處成本反而更高。",
    disruptionMechanism:
      "美國公寓的噪音處理有三層機制：先當面或紙條講一次，再寫 email 給 management，最後才是報 non-emergency 警察。語用上第一層要用 I 陳述加請求：「Hey, I can hear the TV through the wall after midnight. Would you mind turning it down?」 關鍵是給出具體時間與具體來源，而不是說 「You're loud」。第二層是文件語域：noise complaint 要有日期與時間，讓管理公司可以歸檔並採取行動。",
    transitionRisk:
      "風險在誤判嚴重性：對方是「吵」還是「違規」。Party 噪音屬於 courtesy 層級，可以先用講的；吸菸（smoking in a non-smoking building）、占用消防通道（parking in the fire lane）則是明確違規，直接找 management。另一個邊界是 quiet hours 通常寫在 lease 裡（常見是 10 p.m. 到 7 a.m.），引用條文比描述感受有效得多。講感受只會換來爭論，講條文才會換來處理。",
    newOrder:
      "實務順序：先當面或留紙條講一次，用 I 句型與具體時間；再寫 email 給管理公司，用 「I'm writing to report a recurring noise issue in unit 4B」 這種文件語域並附上日期；最後才考慮報警。對管理委員會不要寫 「My neighbor is so annoying」，要寫 「On March 3 and March 5, there was music past midnight, which is outside the quiet hours in our lease.」 事實可查，感受不可查。這三層不能跳過：跳過第一層會被說成不給對方機會，直接跳到第三層則會讓你變成那個難相處的人。",
    powerGame:
      "噪音政治的核心是誰能定義「合理」。租約裡的 quiet hours 預設了某種作息與家庭型態，寫成文件後看似中立，實際上是主流群體的生活規範。台灣人常被視為「好相處、不會抱怨」，於是長期被當成可以壓縮的鄰居。反過來，過度升級（動不動報警）也會被貼上難搞標籤，而在種族脈絡下，報警對少數族裔的成本特別高。知道這三層機制的人，才能在容忍與升級之間找到安全位置。",
  },
  {
    id: "n6-5",
    dimensionId: "d6",
    title: "押金、退租與驗屋",
    summary: "押金不是靠交情拿回來的，是靠照片、期限與 normal wear and tear 這個法律預設值。",
    confusion: "high",
    phase: "p2",
    driverTags: [1, 5],
    oldParadigm:
      "台灣人退租時想的是「押金拿回來」，但不知道美國押金有法定上限與退還期限，於是往往放棄爭取，或在交屋時說 「It's fine, don't worry about it」，結果沒有任何紀錄。另一種常見反應是過度清潔，把牆壁重新粉刷，卻不知道房東本來就不能要求你這麼做。台灣人熟悉的是「房東來看過、雙方講好」，美國的機制卻是「文件與期限」。",
    disruptionMechanism:
      "押金機制的三個支點是證據、期限、定義。證據是 move-in inspection 的照片與 walk-through 的書面清單；期限是州法規定的退還期限（常見 14 到 30 天）；定義是 normal wear and tear——牆壁釘孔、地毯輕微磨損、漆面自然褪色都不算扣款理由。語用上要用 「I'd like to schedule a pre-move-out inspection」，並在 email 寫 「Please return my security deposit to the address on file by April 20.」 這三個支點缺任何一個，押金就會變成房東單方面的解釋。",
    transitionRisk:
      "最常見的兩個坑：一是沒給 forwarding address，房東可以用這個理由延遲或把支票寄到舊址；二是被收 cleaning fee 與 carpet cleaning 兩次。台灣人不會用 normal wear and tear 反駁，於是默默接受扣款。另一個邊界是 itemized deduction：房東必須逐項列出扣款理由與金額，只寫一句 「cleaning」 通常不合法。學會要求這份清單，等於拿到談判的起點。",
    newOrder:
      "正確流程是：入住時拍照並當天 email 給房東存檔；退租前主動要求 pre-move-out inspection 並逐項確認；用 「Could you send me an itemized list of the deductions?」 要求明細；若超過法定期限仍未退，用 「I have not received my security deposit within the statutory period」 這句正式語域啟動爭議，同時保留所有信件。整個流程的重點不是爭吵，而是讓每一個步驟都留下可以拿出來對照的紀錄。",
    powerGame:
      "押金是房東與房客之間的資訊不對稱：房東握有定義「髒」的權力，房客只有照片與條文。台灣人常因為怕麻煩而放棄小額押金，實際上等於補貼了房東的隱形成本。而 normal wear and tear 這個詞本身就是法律預設值，不懂它的人在協商中完全沒有籌碼。反過來，知道自己權益的房客在美國會被房東私下標記為 difficult，但這個標籤的代價，遠小於每個月被多扣一筆錢。",
  },
  /* ---------------- d7 職場會議郵件與回饋 ---------------- */
  {
    id: "n7-1",
    dimensionId: "d7",
    title: "會議開場與插話",
    summary: "美國會議預設有話就講，插話是標記而不是請求許可；會前讀 agenda 才是真正的入場券。",
    confusion: "high",
    phase: "p2",
    driverTags: [6, 3],
    oldParadigm:
      "台灣人開會習慣等主管點名才講話，要插話時會說 「Sorry, excuse me」 或 「Can I say something?」，結果被理解成沒準備或不確定。美國會議的預設剛好相反：每個人都預期自己會發言，沉默會被解讀為沒有觀點。開場也有固定腳本：確認 agenda、分配時間、決定誰做筆記、講清楚 next steps。台灣人常以為這些是形式，其實它們是這場會議的權力地圖。",
    disruptionMechanism:
      "插話的語用工具是三句話：Can I jump in here?、Just to add to that、I'd like to build on what Sarah said。這三句的功能是「標記插話」而不是「請求許可」，它們同時宣告你有話要說，並且承認前面那個人的貢獻。時機比句子更重要：在對方句子的停頓處切入，而不是在句中硬切。開場的腳本也一樣：主持人說 「Let's go over the agenda」 是在分配發言順序，不是寒暄。",
    transitionRisk:
      "最大的風險是把插話做成一種請求：先道歉再發言，重量就被自己削弱了。美國職場把 Sorry 保留給真正的失誤，開會插話道歉會讓人覺得你不確定自己在講什麼。另一個邊界是遠端會議：舉手功能、chat 輸入、reaction 表情是另一套插話管道，不會用就等於被消音。還有被打斷時的收回方式：說 「Let me finish the thought」 而不是 「Sorry, I wasn't done」。",
    newOrder:
      "可靠做法是四步：會前讀 agenda 並準備一個 point；會中用 「Can I jump in here?」 切入，用 「Building on what Dana said」 承接他人；被打斷時用 「Let me finish the thought」 收回話語權；收尾時用 「So the next step is X, and Y owns it, right?」 把決策與負責人講清楚並寫進會議紀錄。發言不追求長，追求被記錄。不會插話的人不是沒有意見，而是意見從來沒有機會被寫進會議紀錄裡。",
    powerGame:
      "會議發言權是職場最隱形的階級。誰能插話、誰的話被重述（as Sarah said）、誰被指派 next step，決定了誰被看見。台灣人被教導「等別人講完」，在美國會議裡等於自願放棄能見度。而美國人重述別人的話其實是一種權力動作：它同時展示傾聽能力與地位，因為只有有餘裕的人才會替別人記功。不發言的人不會被討厭，只會被忘記。",
  },
  {
    id: "n7-2",
    dimensionId: "d7",
    title: "郵件開頭結尾與 CC 文化",
    summary: "美式商務郵件是低寒暄高密度的工單，CC 是問責機制而不是禮貌動作。",
    confusion: "critical",
    phase: "p1",
    driverTags: [4, 2],
    oldParadigm:
      "台灣人寫英文 email 常以 「Dear Sir/Madam, how are you? I hope you are well.」 開頭，結尾寫 「Sorry for the inconvenience」 或 「Please do not hesitate to contact me.」 這些句子在美國職場顯得過時、冗長，而且把重點埋掉了。美國同事讀信的平均時間只有幾秒，第一句話如果還在寒暄，你的請求就會被掃描過去。寒暄本身沒有錯，錯的是把寒暄放在請求前面，讓對方必須先讀完一段鋪陳才知道你要什麼。",
    disruptionMechanism:
      "美式商務 email 的語域是「低寒暄、高資訊密度」：開頭直接寫 Hi Dana, 或乾脆寫 Dana,；第一句就是請求或結論，例如 「Could you send the Q3 numbers by Thursday?」；結尾用 Best,、Thanks, 或直接簽名字。CC 是問責機制：被 CC 的人被預設為需要知道或需要負責，而不是被禮貌告知。主旨行本身就是一張工單標題，寫成 「Action required: Q3 numbers by Thursday」 會直接提高回覆率。",
    transitionRisk:
      "常見錯誤是把 CC 當成「告知」而濫用，把無關的人拉進來會被視為政治操作。另一個邊界是 Reply all 文化：美國人常對全部回覆一句 「Thanks!」 造成通知風暴，於是衍生出 「Please don't reply all」 的潛規則。還有縮寫：EOD（end of day）、FYI（for your information）、NFA（no further action）要先理解再用，用錯會讓人誤判優先順序。",
    newOrder:
      "實務模板：主旨行寫成 「Action required: Q3 numbers by Thursday」；本文三段式——目的、背景、請求與期限；結尾寫 「Thanks, Alex」。需要對方回覆就明寫 「Please confirm by EOD Thursday」；純告知就用 「FYI, no action needed.」 當你不確定要不要 CC 對方時，先問一句 「Should I loop in your manager?」 這比事後補 CC 體面得多。判斷標準很簡單：對方讀完你的信，能不能不問任何問題就開始做事。",
    powerGame:
      "CC 是職場的權力顯示器。把主管 CC 進去等於公開施壓，用得恰當能推動事情，用得過頭會被記仇。台灣人常因為不好意思麻煩人，只寄給當事人，結果事情卡在對方信箱裡三個星期；美國人則把 visibility 當成工作本身的一部分。誰被看見，誰就被預設為有貢獻；誰的信從來不抄送任何人，誰就會在改組時最先被忘記。",
  },
  {
    id: "n7-3",
    dimensionId: "d7",
    title: "回饋的包裝",
    summary: "回饋的結構是觀察加影響加請求；先誇三句再講問題，在美國已經被視為過時的包裝。",
    confusion: "paradigm",
    phase: "p3",
    driverTags: [2, 3],
    oldParadigm:
      "台灣人給回饋習慣先誇再貶，或用 「It's okay, but」 這種模糊句收尾，期望對方自己聽出弦外之音。美國同事聽到 It's fine 會直接理解成「沒有問題」，於是錯誤被完整保留下來。另一種常見模式是過度道歉：先說 「Sorry, this is just my opinion」，讓自己的觀察在開口前就失去一半可信度。",
    disruptionMechanism:
      "美式回饋的結構是三段：觀察、影響、請求。先講具體行為（「In Tuesday's deck, the numbers on slide three didn't match the appendix」），再講影響（「The client noticed, and it cost us credibility」），最後給請求（「Could we add a review step before it goes out?」）。正面回饋也必須具體，Great job 在美國職場等於什麼都沒說。這個結構的作用是讓對方有東西可以行動，而不是有東西可以防衛。",
    transitionRisk:
      "過度包裝的風險最大：先誇三句再講問題，對方會在第一句放鬆、第四句感到被背叛，反而懷疑你前三分鐘的誠意。另一個邊界是 feedback sandwich 在美國已被視為過時做法，直接但具體反而更受尊重。還有 I feel like 的濫用會削弱主張，因為它把判斷降級成個人感受。要講感受時講影響：不是 「I feel like the timeline is tight」，而是 「The timeline leaves no buffer for testing」。",
    newOrder:
      "可靠句型：給別人回饋用 「What worked was X. What would make it stronger is Y.」；接受回饋用 「Thanks for flagging that. Can you give me an example so I can fix it?」；不同意時用 「I see it differently, and here's my reasoning」 而不是 「You're wrong」。請求時把下一步講到可執行：誰、在什麼時候、交付什麼。回饋的品質取決於對方能不能立刻行動。當你給的回饋沒有行動項目，對方就只能回一句謝謝，然後什麼都不會改。",
    powerGame:
      "回饋的權力來自誰能定義「好」。美國職場流行 radical candor 這類口號，把直接批評包裝成美德，但實際上能不能承受直接，取決於職級與族裔：同樣一句話，資深白人男性說是坦誠，年輕移民說就可能變成 aggressive。台灣人被視為溫和，在需要強硬回饋的時刻會被跳過；學會直接之後，又可能被貼上難相處的標籤。這個雙重標準本身就是回饋文化的真實結構。",
  },
  {
    id: "n7-4",
    dimensionId: "d7",
    title: "請求、催辦與說不",
    summary: "請求要給動作、期限與拒絕的空間；說不的三層是感謝、明確拒絕、替代方案。",
    confusion: "high",
    phase: "p3",
    driverTags: [3, 2, 5],
    oldParadigm:
      "台灣人說不的時候會說 「Maybe」 或 「I'll try」，美國人聽成「可能會」，於是對方真的排進行事曆。請求時說 「Could you please help me when you're free?」 沒有動作也沒有期限，很容易被無限期擱置。催辦時說 「Sorry to bother you again」 又把緊急性交出去。這三個句子在台灣是禮貌，在美國是風險。",
    disruptionMechanism:
      "請求有三要素：具體動作、期限、拒絕的空間。合起來是 「Could you review the contract by Thursday? If that doesn't work, let me know and I'll find another way.」 說不的三層是感謝、明確拒絕、替代或祝福：「Thanks for thinking of me. I can't take this on this month, but I could look at it in April.」 催辦的固定說法是 Bumping this 或 「Following up on my note from Tuesday」——用中性的動作描述，而不是用情緒。這三個要素的作用是把請求從「看你心情」變成「看你能不能」，對方拒絕的成本變低了，你被無限期拖延的機率也跟著變低。",
    transitionRisk:
      "I'll try 與 Let me see 在美國屬於模糊承諾，對方會當成 yes。另一個邊界是過度道歉：「Sorry to bother you again」 會讓自己看起來不專業，因為它暗示這件事本身不該存在。還有 as soon as possible 沒有定義，最好直接給日期。拒絕時給假理由（編造行程）風險很高，美國人說 「I have plans」 是可接受的模糊理由，但細節編造會被拆穿。",
    newOrder:
      "可靠句型：請求寫 「Could you do X by Y? No worries if not, just let me know.」；拒絕寫 「I won't be able to take this on, but here's what I can do.」；催辦寫 「Just circling back on this, no rush, but I need it for the Friday review.」 當你真的需要時間考慮，就給一個回覆期限：「Can I get back to you by Wednesday?」 這是真承諾，答應了就要做到。很多人不敢說不，是因為怕關係變僵；實際上美國同事聽到清楚的拒絕反而會鬆一口氣，因為他不用再猜你的容量到底有多少。",
    powerGame:
      "說不的能力直接反映權力位置。高階的人可以說 「That's not a priority for me this quarter」 而不附任何理由；低階的人說不就要附上替代方案。台灣人普遍不擅長說不，於是承接過量工作，最後被評為「可靠但沒有界線」，而這個評語通常不會換來晉升。美國文化裡，清楚的 no 其實是尊重對方的表現——它讓對方知道你的容量是真的，而不是無限。",
  },
  {
    id: "n7-5",
    dimensionId: "d7",
    title: "職場 small talk 的界線",
    summary: "small talk 是關係緩衝不是資訊交換；安全話題有固定範圍，私人問題要優雅轉開。",
    confusion: "high",
    phase: "p3",
    driverTags: [1, 6, 7],
    oldParadigm:
      "台灣人常把 small talk 當成浪費時間，開會前直接講正事；或反過來把它當成社交義務，問出 「How much do you make?」 這類過界問題。美國職場的 small talk 功能是建立關係緩衝與信任基線，不是交換資訊。完全跳過它的人會被解讀為冷漠或急躁，而追問薪資、健康、婚姻狀況的人會讓對方立刻築牆。",
    disruptionMechanism:
      "安全的 small talk 話題有固定範圍：週末計畫、天氣、假期、當地活動、對方已知有興趣的事。開場句是 「How's your week going?」 或 「Any plans for the weekend?」——這些是可回答但不需要透露私事的開放式問句。結構上，small talk 通常佔會議前兩三分鐘，接著用 「Anyway」 或 「On that note」 切回正事。聽不出這個訊號的人，會在主持人已經要開始時還在講週末。",
    transitionRisk:
      "風險在兩端：完全不參與（被視為不合群、難親近），以及過度真誠（第一次見面就講家裡的困難）。另一個邊界是話題本身：美國職場對宗教、政治、種族、體重、醫療狀況高度敏感，即使對方主動提起也不宜追問。被問到私人問題時，用 「That's a long story for another time」 轉開，比說 「I don't want to talk about that」 保留更多關係資本。",
    newOrder:
      "實務做法：會議前五分鐘用一個安全話題開場，並記住對方的答案下次可以接；被問到私人問題時用 「That's a long story for another time」 優雅轉開；想結束閒聊時說 「Anyway, I should let you get back to it.」 這三句就能覆蓋多數情境。small talk 的目標不是聊得深，而是讓對方下次願意跟你講話。",
    powerGame:
      "small talk 是美國職場文化的入場費。不參與的人會被排除在資訊網絡之外，因為重要資訊常在閒聊中流出。台灣人常把閒聊視為無效率，於是錯過關鍵訊息與盟友。而界線的設定權掌握在多數群體手上：什麼算「私事」、什麼算「太冷淡」，都是由主流文化定義的。移民常在不知情的情況下被貼上難親近的標籤，而這個標籤會影響專案分配與推薦機會。",
  },
  /* ---------------- d8 社交邀約婉拒與聚會 ---------------- */
  {
    id: "n8-1",
    dimensionId: "d8",
    title: "邀約的模糊與具體",
    summary: "有效邀約要有活動、時間、地點三要素；sometime 只是社交潤滑劑，不是承諾。",
    confusion: "high",
    phase: "p2",
    driverTags: [1, 6],
    oldParadigm:
      "台灣人邀約會說 「有空出來吃個飯吧」，這在美國等於沒有邀約：對方只能回 「Yeah, definitely」，然後各自散開。反過來，美國人說的 「Let's hang out sometime」 也常被台灣人當真，之後等了兩個月沒有下文。問題不在誠意，而在這兩種句子在美國的功能是社交潤滑劑，不是計畫提案。",
    disruptionMechanism:
      "有效的邀約需要三個具體元素：活動、時間、地點。「Want to grab coffee Thursday at 3 at Blue Bottle?」 才是邀約。模糊邀約（We should do this again、Let's get together soon）的功能是結束對話並留下好印象，而不是開啟下一次見面。美國人用 sometime 當作關係的保溫劑，判斷真假的方法只有一個：對方有沒有給時間。有時間就是真的，沒時間就是客氣。",
    transitionRisk:
      "最大的錯是雙向誤判：台灣人把 「Let's hang out」 當真，之後被已讀不回而受傷；或把 「We should get lunch」 當成隨口說說，錯失一段真實的關係。另一個邊界是 「I'm free this weekend」——這是邀請對方提案，不是承諾，你不能自己解讀成對方要約你。還有群組邀約（party、potluck）的回覆期限，通常是 RSVP by 某日，逾期不回會讓主人無法備料。",
    newOrder:
      "操作原則是雙向具體化：收到模糊邀約就用具體問題回應，「I'd love that. What does your week look like?」；自己發出邀約就帶時間與地點，「Are you free Saturday for a hike? I was thinking of Mt. Tam at 9.」；拒絕具體邀約時要給替代時間，「I can't do Saturday, but Sunday afternoon works.」 這裡的關鍵是不要把模糊當成拒絕，也不要把模糊當成承諾；把時間問出來，關係的溫度才會變成一個可以安排的計畫。",
    powerGame:
      "誰能發出具體邀約，誰就在關係裡取得主動權。美國社交文化把主動提案視為自信與尊重，等對方開口的人會被視為被動。台灣人習慣等對方提案，於是關係停滯；而當台灣人說出 sometime 時，又被理解為不感興趣。這個雙向誤判直接影響社交資本的累積，也決定誰會在需要幫忙時先想到你。",
  },
  {
    id: "n8-2",
    dimensionId: "d8",
    title: "婉拒的三層結構",
    summary: "婉拒要三層：感謝、明確拒絕、替代或祝福；含糊的第二層會讓對方持續期待。",
    confusion: "paradigm",
    phase: "p3",
    driverTags: [2, 3, 6],
    oldParadigm:
      "台灣人婉拒常只給理由：「I have something that day.」 這在美國社交語境裡太乾，對方容易追問細節。另一種極端是說 「Maybe」 然後消失，或說 「I'll try to come」 之後不出現。台灣文化把拒絕視為傷感情，於是發展出大量模糊語；結果在美國被解讀為不誠實或不可靠，而不是體貼。",
    disruptionMechanism:
      "美式婉拒的三層是感謝、明確拒絕、替代或祝福。完整句型是 「Thanks so much for asking. I can't make it Saturday, but I'd love to catch up another time.」 關鍵在第二層必須明確：用 I can't 而不是 I might not。第三層可以給時間，也可以只給祝福（「Have a great time!」）。這三層各自有功能：第一層承認對方的善意，第二層關閉期待，第三層保留關係。少任何一層，拒絕就會變成誤會。",
    transitionRisk:
      "常見錯誤是第一層過度道歉：「I'm so sorry, I feel terrible」 會讓對方反過來安慰你，場面變得尷尬。第二層含糊（I'll see、Let me check）會讓對方持續期待，甚至已經替你排了位置。另一個邊界是不要編造細節理由：美國人說 「I have plans」 是可接受的模糊理由，說出具體的假行程反而會被拆穿。還有，拒絕之後不要補一句 「But maybe next time」 除非你真的會主動約。",
    newOrder:
      "可靠句型：拒絕聚會寫 「Thanks for including me. I won't be able to make it, but send me photos.」；拒絕工作邀約寫 「I appreciate the ask, but I don't have the bandwidth this month.」；需要時間考慮寫 「Can I get back to you by Wednesday?」 這句是真承諾，答應了就要回覆。拒絕的成本在美國比想像中低，因為它換來的是清楚與信任。三層的順序不能換：先感謝再拒絕，對方會覺得你尊重他；先拒絕再感謝，對方只會記得自己被拒絕。",
    powerGame:
      "婉拒是關係裡的權力測試。能乾淨拒絕的人被尊重，拖泥帶水的人被看輕，因為後者讓對方付出額外的確認成本。台灣文化把拒絕視為關係的損傷，美國文化把「明確拒絕加保留關係」視為成熟。誤用模糊語會讓台灣人被貼上 flaky 標籤，而這個標籤在職場與社交圈都會傳染。反過來，學會三層結構的人會被當成可以直接問的人，反而得到更多邀約。",
  },
  {
    id: "n8-3",
    dimensionId: "d8",
    title: "聚會寒暄、脫身與告別",
    summary: "派對社交有腳本：進門找主人、寒暄輪流、離開要預告並道謝。",
    confusion: "high",
    phase: "p2",
    driverTags: [6, 2],
    oldParadigm:
      "台灣人在聚會上常黏在熟人旁邊，整晚跟同一個人講話；要離開時說 「I need to go now」 然後直接走出門。美國派對的社交腳本完全不同：寒暄要輪流、離開要預告、告別要跟主人說。台灣人常覺得自己已經盡了禮數，主人卻覺得這個人來了就只找自己朋友，甚至沒打聲招呼就消失。",
    disruptionMechanism:
      "派對寒暄有四步：自我介紹、問對方怎麼認識主人、找共同點、交換下一步（要不要加聯絡方式）。開局句是 「How do you know the host?」，這句幾乎萬用，因為它讓對方可以自由選擇要講多少。脫身的訊號是身體語言加一句話：「I'm going to grab some water, but it was great talking to you.」 告別要跟主人說 「Thanks for having me」，而且最好在離開前十五分鐘先預告一次。",
    transitionRisk:
      "風險在兩端：直接消失（被視為失禮）或拖太久（被視為不會讀空氣）。另一個邊界是 Irish goodbye（不告而別）在年輕族群中已被接受，但在家庭聚會或正式場合仍然失分。離開時說 「I'm leaving」 太突兀，標準說法是 「I should start heading out.」 還有，不要在主人還在跟你講話時看手機找鑰匙，那會被讀成你早就想走。",
    newOrder:
      "實務腳本：進門先跟主人打招呼並問 「Can I help with anything?」；寒暄用 「How do you know the host?」 開局，聊三到五分鐘就輪到下一位；想離開時說 「I have an early start tomorrow, so I'm going to head out. Thanks so much for having me.」 這句同時給了理由、動作與感謝，不會讓主人覺得被冷落。派對社交的目標不是聊得久，而是讓每個人都覺得你有來過、有交流、也有好好道別。",
    powerGame:
      "派對社交是美國社會資本的累積現場。誰能自然地穿梭人群，誰就被視為社交能力強；只跟熟人講話的人在這裡被解讀為封閉。離開的時機更是一種地位訊號：待到最後的人被視為核心圈，早走的人必須給出好理由。而主人這個角色掌握整場的資源分配——誰被介紹給誰、誰被冷落，都由主人決定。懂得先跟主人建立關係的人，等於先拿到整場的社交地圖。",
  },
  {
    id: "n8-4",
    dimensionId: "d8",
    title: "帶伴、伴手禮與分攤",
    summary: "美國聚會有三種模式：host 全包、potluck、BYOB；分帳是平等，不是計較。",
    confusion: "high",
    phase: "p2",
    driverTags: [6, 1],
    oldParadigm:
      "台灣人帶伴手禮是重要禮節，會說 「This is a small gift, it's not much.」 美國人聽到會困惑，不知道該怎麼回應。反過來，台灣人不知道美國聚會常常是 potluck（各帶一道菜），空手去會被視為失禮；也不清楚 BYOB 是 Bring Your Own Beverage 的縮寫，代表自己要帶酒。這些規則沒有寫在邀請函上，但每個人都預設你知道。",
    disruptionMechanism:
      "美國聚會有三種模式，決定你該帶什麼。host 全包：帶一份 host gift，酒或甜點最安全。potluck：帶一道能分食的菜，並先問 「What can I bring?」 BYOB：自己帶想喝的飲料。三種模式的界線由邀請函與主人的說明決定。分帳的語用也有固定說法： 「Shall we split it?」 或 「Let's just split it evenly, and I'll Venmo you.」 這些句子預設雙方地位平等，不需要互相請客來建立關係。",
    transitionRisk:
      "常見錯誤是問 「How much do I owe you?」 卻不主動付，變成在等對方開口；或在 potluck 場合帶了不夠分量的東西。另一個邊界是伴手禮的謙辭：說 「It's nothing」 會讓對方不知如何回應，直接說 「I brought this for you, hope you like it.」 最自然。還有 plus one 的文化：邀請函上寫 +1 是明確的，沒寫就代表只能自己來，硬帶伴會讓主人很為難。",
    newOrder:
      "實務做法：收到邀請先問 「Can I bring anything?」；potluck 就帶一道能分食的菜並準時到；帶伴手禮時說 「I brought this for you, hope you like it.」；分帳時說 「Want to just split it evenly and I'll Venmo you?」 如果對方堅持請客，就說 「That's very generous, thank you」 並在下次主動回請，不要當場爭搶帳單。先問再帶，永遠比事後補救便宜；多問一句就能避免帶錯東西的尷尬，也讓主人知道你是願意配合的人。",
    powerGame:
      "這些規則是美國中產階級的社交契約：不寫下來，但每個人都知道。台灣人帶了昂貴的伴手禮反而造成壓力，因為對方會覺得必須回禮；帶太少又失禮。而分帳文化更微妙：搶著付全部的人會讓對方不舒服，因為美國人把各自付視為平等，而不是計較。誤解這套規則的人不會被指正，只會被默默歸類為「不懂這裡的規矩」，然後被少邀請幾次。",
  },
  {
    id: "n8-5",
    dimensionId: "d8",
    title: "酒精、界限與安全話語",
    summary: "拒酒有三層說法，安全話語有固定句型；說得清楚的人反而被尊重。",
    confusion: "critical",
    phase: "p3",
    driverTags: [2, 6],
    oldParadigm:
      "台灣人在社交場合常不好意思拒酒，會說 「No, I don't drink」 然後被追問原因，或乾脆喝一點意思意思。美國社交場合的酒精文化其實有明確的拒絕腳本與安全話語，但台灣人不熟悉，於是常被當成需要說服的對象。另一個常見情況是朋友已經喝太多，台灣人卻不知道怎麼開口介入，只能在旁邊乾著急。",
    disruptionMechanism:
      "拒酒有三種層級：直接（「I'm not drinking tonight」）、理由（「I'm driving」 或 「I'm on medication」）、轉移（「I'm good with water for now」）。安全話語也有固定形式：「I'm going to call it a night」 是離開的宣告，「Let me get you some water」 是照顧朋友，「Do you want me to call you a ride?」 是介入。這些句子的功能是讓對方不必猜，直接知道你的意思。美國人對 「No thanks」 的接受度很高，多解釋反而顯得心虛。這三層由淺到深，越往後越不需要解釋；解釋越多，對方越有機會逐一反駁。",
    transitionRisk:
      "風險在用 「I can't drink」 這種說法，容易被追問為什麼；也風險在講太多理由，讓對方有機會逐條反駁。另一個邊界是 「I'm fine」 在酒醉語境下是危險訊號，不能當成安全保證；真正有效的判斷是看對方的行動能力而不是他的回答。還有，不要在朋友喝多時說 「You should stop drinking」，這會引發爭吵，改成提供選項比較有效。",
    newOrder:
      "實務做法：手上有一杯飲料（可以是水）就能大幅減少被勸酒的頻率；想離開就說 「I'm heading out, but text me when you get home.」；朋友喝太多時用 「Let me get you an Uber」 或 「Let me grab you some water」 而不是命令式。設界限的標準句是 「I'm good, thanks」——短、明確、不帶歉意，說完就轉話題。界限說得越短，對方越沒有空間可以討價還價。",
    powerGame:
      "酒精是美國社交的潤滑劑，也是權力與界線的測試場。能不能說 「No thanks」 而不被追問，反映一個人的社交地位與周遭的尊重程度。台灣人常因不好意思掃興而喝過量，實際上美國人更尊重能清楚設界限的人。而安全話語的存在本身就是一種文化保險：懂得說 「Let me get you a ride」 的人被視為可靠的朋友，不懂的人則在需要時缺席。懂這套語言的人，不只是保護自己，也在累積信任。",
  },
  /* ---------------- d9 客服抱怨與解決問題 ---------------- */
  {
    id: "n9-1",
    dimensionId: "d9",
    title: "抱怨的緩衝與升級",
    summary: "有效抱怨是事實加影響加要求；道歉開頭會稀釋嚴重性，威脅則會觸發防禦。",
    confusion: "high",
    phase: "p2",
    driverTags: [3, 2],
    oldParadigm:
      "台灣人抱怨時容易先道歉再說明：「Sorry to trouble you, but my package is late.」 或反過來直接在情緒上升高：「This is unacceptable!」 前者讓客服判斷這件事不嚴重，後者讓客服進入防衛模式。美國客服的訓練是處理結構化資訊，不是處理情緒；兩種開場都會讓你落到低優先佇列。",
    disruptionMechanism:
      "抱怨的三段式是事實、影響、要求。事實要含可查的編號：「I placed order 4471 on March 3.」 影響要說明代價：「It was supposed to arrive March 8, and I still don't have it.」 要求要具體：「Could you either ship a replacement or refund the charge?」 緩衝的正確用法是把自己和對方放在同一邊：「I understand you're not the one who caused this, but I need help fixing it.」 升級則用 「Could I speak with a supervisor, please?」 這個三段式之所以有效，是因為它讓客服可以直接在系統裡對應到一個可處理的項目，而不是必須先安撫你的情緒。",
    transitionRisk:
      "常見錯誤是先把情緒講完才講事實，客服只能回應情緒，於是對話在原地打轉。另一個邊界是威脅：說 「I'm going to sue you」 或 「I'll leave a bad review」 會讓對方轉入風險控管模式，反而停止協助。有效的是期限式要求：「I'd like this resolved today.」 還有，不要在第一句就要求主管，先給一次機會，否則會被記錄成不願配合的客戶。",
    newOrder:
      "可靠腳本是：「Hi, I'm calling about order 4471. It was due March 8 and hasn't arrived. I'd like a replacement shipped today or a full refund. Can you help me with that?」 客服拒絕時接一句：「I understand. Could you transfer me to someone who can authorize that?」 全程保持平靜語域，並記下時間、姓名與案件編號。很多人以為要吵才能拿到結果，其實是結構在決定結果：把事實、影響、要求按順序講清楚，對方的選項就只剩下處理或升級。",
    powerGame:
      "客服體系的權力設計是把憤怒轉成流程。會用結構化語言的人能拿到結果，只會生氣的人被貼上 difficult customer 標籤並被快速打發。台灣人的過度禮貌會讓客服判斷「這個人不會追究」，於是給出最低成本的處理方案。而 「I understand you're not the one who caused this」 這句話的作用是讓對方站到你這邊，因為客服人員本身也在體制裡受苦，敵意只會讓他照本宣科。",
  },
  {
    id: "n9-2",
    dimensionId: "d9",
    title: "要求補償與退款",
    summary: "要求補償要講出具體金額與形式；store credit 與 restocking fee 都是可談的預設值。",
    confusion: "high",
    phase: "p2",
    driverTags: [3, 5],
    oldParadigm:
      "台灣人常不好意思開口要求補償，會說 「It's okay, I just wanted to let you know.」 這句在美國客服系統裡等於主動放棄權益。美國人會直接說 「I'd like a refund.」 或 「Can you waive the fee?」 台灣人把要求補償等同於佔人便宜，於是默默吞下損失；客服系統卻正是利用這個心態，把成本轉回消費者身上。",
    disruptionMechanism:
      "要求補償的語用關鍵是具體金額與具體形式。不是 「Can you do something for me?」，而是 「I'd like a full refund of $48.99 to my original payment method.」 談判時用 「What's the best you can do?」 讓對方先提案，再回應。升級籌碼要選真實且有成本但不會傷到自己的選項，例如 「I'll need to dispute the charge with my card issuer.」 這句話的重點是它真的會發生，而不是恐嚇。把金額與形式講清楚，客服就不能用一份模糊的補償把你打發掉。",
    transitionRisk:
      "風險在兩個極端：完全不要求（損失自己吞），或要求超出合理範圍（被視為濫用政策，客服會停止讓步）。另一個邊界是 store credit 陷阱：客服通常先給 store credit，要明確說 「I'd prefer a refund to the original payment method.」 還有 restocking fee 與 return window：多數商家是三十天，錯過期限就失去籌碼，所以收到貨就要立刻檢查，不要放著等。",
    newOrder:
      "實務句型：「I'd like a refund rather than store credit.」、 「Can you waive the restocking fee?」、 「I'll dispute the charge if we can't resolve this today.」 每次通話記下時間、客服姓名與案件編號，並在 email 裡重述一次。當對方說 「That's our policy」，回一句 「I understand, but given the circumstances, is there an exception you can make?」 這是把政策從牆變成門。這些句子的共同點是都把對話拉回合約層級：不是你可憐，而是政策本來就允許，只是預設值站在商家那邊，需要你主動翻面。",
    powerGame:
      "退款政策的設計本身就把風險轉給消費者：退貨期限、restocking fee、store credit 優先處理。台灣人常把要求補償視為不道德，於是在美國市場系統性地損失金錢，而且損失的金額會隨消費增加而累積。懂得說 「I'd prefer a refund」 的人，其實只是在行使合約裡本來就有的權利。真正的差別不在於誰比較善良，而在於誰知道政策是可以談的。",
  },
  {
    id: "n9-3",
    dimensionId: "d9",
    title: "轉接、等待與重述問題",
    summary: "每轉一次手資訊就掉一次，所以要問姓名、要案件編號、並用三句話重述問題。",
    confusion: "critical",
    phase: "p1",
    driverTags: [5, 1],
    oldParadigm:
      "台灣人打客服電話常在轉接時說 「OK」 然後重頭講一遍，講到第三遍開始不耐煩，語氣變差，結果被貼上難搞標籤。美國客服系統的設計是每轉一次手，資訊就掉一次；台灣人以為客服之間會交接，實際上常常是從零開始。不懂得主動要求交接與紀錄的人，會在同一個問題上耗掉整個下午。",
    disruptionMechanism:
      "轉接時的標準動作是三個：先問 「Who am I speaking with?」 記下姓名，再問 「Could you give me a reference number for this call?」 取得案件編號，最後說 「Could you brief the next person so I don't have to repeat everything?」 重述問題用摘要式而不是敘事式：「I'm calling about a damaged item from order 4471. I've already spoken with two agents. I need a replacement.」 等待時用 「I'll hold」 明確表態，或要求 「Can I leave my number for a callback?」 這三個動作看起來很瑣碎，卻是把客服的承諾從口頭變成可稽核紀錄的唯一方法。",
    transitionRisk:
      "常見錯誤是在等待音樂中掛斷，等於放棄排隊位置；或被轉接後重新講完整故事，浪費時間也浪費對方的耐心。另一個邊界是 「Please hold」 是命令不是請求，不需要道歉。還有 「Is there anything else I can help you with?」 是收尾訊號，回答 「No, that's all, thank you」 就能結束，不要在那時才提出新的要求。",
    newOrder:
      "實務流程：開場先說 「I need help with X」；被轉接時要求對方交接並取得編號；重述固定三句——問題是什麼、我已經做過什麼、我要什麼；結束時確認 「So my case number is 88213, and someone will call me within 48 hours, correct?」 把時間、編號與承諾都講出來，事後才有依據追蹤。當你把編號與期限講出來，對方要嘛答應，要嘛拒絕，兩種結果都比含糊的承諾好處理。",
    powerGame:
      "客服流程的設計把重複敘述的負擔放在消費者身上，這是成本控制而不是服務失誤。懂得要求 reference number 與 escalation 的人能拿到結果；不熟悉的人會在第三次轉接時放棄。台灣人常把再說一次視為麻煩別人，但在這個系統裡，堅持重述才是唯一能推進的方式。會寫下姓名與編號的人，實際上是在把客服的承諾變成可稽核的紀錄。",
  },
  {
    id: "n9-4",
    dimensionId: "d9",
    title: "道歉的接受與拒絕",
    summary: "道歉在美國是責任的確認而不是情緒的安撫；說 It's fine 等於關閉後續處理。",
    confusion: "high",
    phase: "p3",
    driverTags: [2, 7],
    oldParadigm:
      "台灣人收到道歉會說 「It's okay, don't worry about it」 或 「No problem」，即使心裡很不舒服。美國人在正式場合會說 「Thank you for the apology」 而不說 It's fine，因為 It's fine 會讓對方認為事情已經結案。台灣文化把道歉當成關係修復的終點，美國文化把它當成解決問題的起點；這個差異讓台灣人反覆被同一件事坑到。",
    disruptionMechanism:
      "接受道歉有三種語域：輕度是 「No worries」；中度是 「I appreciate you saying that」；正式是 「Thank you for the apology. I'd like to know what you'll do to prevent this from happening again.」 拒絕道歉則要說明影響仍存在：「I hear you, but the damage is already done. What I need is X.」 真正的道歉必須包含 I 與具體內容，像 「I'm sorry I missed the deadline」；而 「I'm sorry you feel that way」 是假道歉，會立刻激怒對方。判斷真假道歉的方法很簡單：有没有用到 I、有沒有講出具體事件、有沒有給出下一步。",
    transitionRisk:
      "風險在過度接受：台灣人常說 It's fine 讓對方以為事情結束，結果同一個問題反覆發生，因為對方以為已經結案。另一個邊界是程度的拿捏：My apologies 在美國是輕度道歉，重大事件要用 「I'm truly sorry」；反過來，把小事講成重大事件也會讓對方覺得你在施壓。還有，不要在收到道歉時立刻要求金錢，先確認處理方式再談補償。",
    newOrder:
      "可靠句型：接受但不關閉是 「Thanks for owning it. Can we talk about what happens next?」；拒絕是 「I appreciate the apology, but I still need this fixed by Friday.」；自己道歉時用 「I messed up the timeline. Here's what I'm doing to fix it.」 這三句都把對話從情緒拉回行動，而行動才是道歉真正的價值。學會在收到道歉時不急著說沒關係，才算真正拿回主導權；關係不會因為一句清楚的界線而破裂，反而會因為你說清楚而變得可預測。",
    powerGame:
      "道歉在美國是責任的確認，不是情緒的安撫。接受道歉時說 It's fine，等於放棄追究的權力，而且對方會把你的寬容當成這件事沒有成本。台灣人習慣用 「沒關係」 維持表面和諧，卻在無意中訓練對方不必改進。反過來，美國職場也會用 「I appreciate you flagging that」 這種不帶承諾的句子來消化不滿——聽得出這句話沒有實際內容，才不會被安撫過去。",
  },
  {
    id: "n9-5",
    dimensionId: "d9",
    title: "留言與郵件範本",
    summary: "留言與客服信要能讓對方不必追問就行動：對象、問題、要求、期限四項齊全。",
    confusion: "high",
    phase: "p2",
    driverTags: [4, 5],
    oldParadigm:
      "台灣人留言常說 「Hi, this is Alex, please call me back, thank you.」 資訊不足，對方回電時還要再問一次是什麼事，於是又多一輪往返。客服 email 也常見沒有主旨行、沒有訂單編號、沒有說明要什麼，結果被系統歸類為低優先或直接轉給錯誤部門。台灣人把留言當成禮貌性通知，美國客服把它當成工單。",
    disruptionMechanism:
      "Voicemail 的標準結構是姓名、事由、號碼、方便接聽時間：「Hi, this is Alex Chen calling about my order 4471. My number is 555-0142. I'm available after 5 p.m. today or any time tomorrow. Thanks.」 客服 email 的結構是主旨含訂單編號與問題、本文三段（事實、要求、期限）、結尾附上截圖。核心目標只有一個：讓對方不需要追問就能採取行動。這也解釋了為什麼同一個問題，有人一封信就解決，有人要寫五次。",
    transitionRisk:
      "常見錯誤是留言講太久，超過三十秒的語音留言通常會被忽略；或 email 寫成一段情緒抒發，沒有可行動的項目。另一個邊界是措辭的時代感：Please advise 這類老式結尾在美國已顯過時，改用 「Let me know if you need anything else.」 還有全大寫等同吼叫，以及在信裡用太多驚嘆號會降低嚴重性。附件截圖要清楚標示哪一張是哪個問題。",
    newOrder:
      "實務檢查清單是四項：對方是誰（姓名或部門）、問題是什麼（訂單編號加現象）、我要什麼（退款、補寄或回電）、期限是什麼（具體日期）。四項齊全的訊息，回覆速度通常快一倍，因為它可以直接變成 ticket。缺任何一項，都會多一輪往返，而每一輪往返都會讓你的問題在佇列裡往後排。",
    powerGame:
      "書寫格式本身就是效率的展現：寫得清楚的人被預設為專業，寫得含糊的人被預設為麻煩。客服系統的處理優先順序常取決於訊息是否可歸類，換句話說，取決於你寫得像不像一張工單。台灣人常因為怕打擾而寫得過度簡短，結果反而需要更多次聯絡。這個落差看起來只是格式問題，實際上決定了你的問題被處理的速度與結果。",
  },
  /* ---------------- d10 幽默諷刺與跨文化閒聊 ---------------- */
  {
    id: "n10-1",
    dimensionId: "d10",
    title: "諷刺與反話的辨識",
    summary: "反話靠語調、誇張詞與共享處境運作；聽不懂的人會被當成 outsider，不確定就直接問。",
    confusion: "critical",
    phase: "p4",
    driverTags: [7, 1],
    oldParadigm:
      "台灣人常把美國人的反話當真：同事說 「Oh great, another meeting」 卻笑著說，台灣人可能回 「Yeah, I like meetings too.」 結果被當成聽不懂。也有相反情況，把對方的真誠讚美當反話：有人說 「I love your shirt」，台灣人回 「Really? It's old.」 讓對方尷尬。這兩種誤判的根源是一樣的：把字面當成全部。",
    disruptionMechanism:
      "辨識反話有三個線索：語調（拖長的 Oh 與降調）、誇張詞（fantastic、love、thrilled 用在不喜歡的事上）、以及共享處境（大家都知道那件事很荒謬）。反話的語用功能是建立同盟感，意思是「我們都知道這很荒謬，只有我們兩個懂」。回應方式有兩種：接著演（「Right, my favorite part」）或直接承認現實（「Yeah, it's rough.」）。這兩種都表示你聽懂了。",
    transitionRisk:
      "風險在兩個方向：把反話當真會被視為遲鈍；把真誠讚美當反話則會讓對方覺得自己被懷疑。另一個邊界是文字訊息：沒有語調時反話極易被誤解，所以美國人會加 kidding、lol 或 /s 來標記。當你不確定時，最好的策略是直接問 「Are you being sarcastic?」——美國人通常不介意被這樣問，因為它表示你在意對方的意思，而不是裝懂。",
    newOrder:
      "可靠策略是三條：不確定就問；聽得懂就用同樣語域回應；自己開反話時加上標記，例如 「Kidding aside」 或 「But seriously」，讓對方知道界線在哪。千萬不要用反話來講真正重要的訊息，例如工作期限或健康狀況，因為那會被合理地當成玩笑帶過。",
    powerGame:
      "反話是群體內部的通行證。聽得懂的人被視為自己人，聽不懂的人被視為 outsider，而 outsider 的待遇通常不是敵意而是疏遠。反話的界線由多數群體定義：誰能開誰的玩笑，通常是地位高的人對地位低的人開。台灣人不熟悉這套訊號，常被貼上 literal 或 slow 的標籤；反過來，學會用反話的人也等於接受了這套權力規則，成為可以對別人開玩笑的那一邊。",
  },
  {
    id: "n10-2",
    dimensionId: "d10",
    title: "自嘲與謙虛的差異",
    summary: "美國的謙虛是自嘲而不是否認；接受讚美要說謝謝並補上細節或分享功勞。",
    confusion: "high",
    phase: "p3",
    driverTags: [7, 2],
    oldParadigm:
      "台灣人接受讚美時會說 「No, no, it's not that good」 或 「I just got lucky」，這在美國會被視為否定對方的判斷力。美國人的謙虛是自嘲而不是否認：說 「I spent three hours on it, but hey」 或 「I'm a terrible cook, but I make a mean grilled cheese.」 這兩種說法都保留了自我價值。台灣式的三連否認，在美國會讓人懷疑自己是不是說錯話。",
    disruptionMechanism:
      "接受讚美的正確動作是接受加分享：「Thanks! I spent a lot of time on the opening slide.」 或 「Thanks, it was a team effort.」 自嘲的功能是降低自己的威脅感，同時維持自信，它的結構是「承認弱項加保留強項」。否認的功能則是把自己從功勞名單上移除。這兩種在表面上都叫謙虛，在美國的語用效果卻完全相反：一個讓人想繼續稱讚你，一個讓人想停止跟你談這件事。",
    transitionRisk:
      "常見錯誤是三連否認：說 No、轉移話題、再反誇對方。美國人會覺得這個回應很奇怪，甚至懷疑是不是自己誇錯了。另一個邊界是自嘲的適用範圍：它可以用在社交場合，但不能用在面試、履歷或績效評估，也不能拿來貶低自己的專業能力。還有，被誇獎時立刻反誇對方，在美國會被讀成心虛或敷衍。",
    newOrder:
      "可靠句型：接受讚美寫 「Thanks, I appreciate that. It was a team effort.」；自嘲寫 「I'm not going to win any design awards, but it works.」；對熟朋友可以用幽默回應 「I'll take that, considering the source.」 原則是：先收下，再補充。補充的內容可以是細節、過程或功勞分配，但不能是否認。否認自己的功勞不會讓你顯得謙虛，只會讓對方下次不再開口稱讚你。",
    powerGame:
      "謙虛在東亞是美德，在美國職場卻可能被讀成缺乏自信或溝通不良。台灣人常在面試與績效評估中吃虧，因為他們在關鍵時刻否認自己的貢獻，而否認在美國的評估系統裡等於沒有發生過。反過來，過度自誇在美國也會被討厭，平衡點是自信但不囂張，而這個平衡點本身就是文化的產物。學會接受讚美，不是學會虛榮，而是學會讓自己的貢獻在別人的紀錄裡存在。",
  },
  {
    id: "n10-3",
    dimensionId: "d10",
    title: "玩笑的界線與冒犯",
    summary: "玩笑有安全區、灰色區與禁區；越界時要承認，而不是用 I was just kidding 當通行證。",
    confusion: "critical",
    phase: "p4",
    driverTags: [7, 2, 3],
    oldParadigm:
      "台灣人常把開玩笑當成親近的表現，會拿對方的外表、口音或工作習慣開玩笑，認為笑一笑就過去了。美國文化裡，能開玩笑的對象與題材有嚴格分層，而分層的規則不會寫在任何地方。台灣人常在不知情的情況下越界，然後用 「I was just joking」 補救，結果被認為是在否認責任，而不是在道歉。",
    disruptionMechanism:
      "安全區包括自己的失敗、天氣、通勤、通用流行文化。灰色區是對方的穿著、工作習慣、戀愛狀況——要看你們的熟度。禁區是種族、宗教、性別、身體特徵、心理健康、財務狀況。語用上，玩笑的功能是測試關係距離：對方笑著接話代表距離縮短，回應冷淡或轉話題就是訊號。越界時的正確修復是 「That came out wrong, sorry. Let me try again.」 而不是 「I was just kidding.」",
    transitionRisk:
      "風險在事後補救失敗：I was just kidding 在美國已經不是免責通行證，對方會覺得你在指控他太敏感。另一個邊界是群體內部的玩笑：in-group 的自嘲由成員自己開才安全，外人模仿會被視為冒犯，即使沒有惡意。還有，不要用玩笑來說真正在意的事，因為玩笑給了對方一個合法的忽略管道。",
    newOrder:
      "實務原則：先觀察對方的玩笑風格再決定要不要跟著開；不確定就不要開；越界時說 「That was a bad joke on my part. I apologize.」 而不是 「You're too sensitive.」 想測試水溫，可以先開自己的玩笑，看對方是否接。如果對方明顯不舒服，最有效的做法是立刻停止並換話題，而不是解釋你的本意。",
    powerGame:
      "玩笑的界線反映權力結構：誰能開誰的玩笑，幾乎總是地位高的人對地位低的人。移民與少數族裔常成為玩笑的對象，而能不能反擊取決於你在群體中的位置。台灣人若不了解這套分層，很容易在無意中越界，或反過來長期忍受被開玩笑卻不知如何反擊。而 「I was just kidding」 之所以失效，是因為它把責任從自己身上移到對方的感受上，這正是權力不對稱的語言形式。",
  },
  {
    id: "n10-4",
    dimensionId: "d10",
    title: "跨文化閒聊的誤判",
    summary: "美國的熱情是社交溫度不是關係承諾；判斷關係要看行為，而不是看話語。",
    confusion: "paradigm",
    phase: "p3",
    driverTags: [1, 6, 7],
    oldParadigm:
      "台灣人常以為美國人熱情就代表友誼：對方說 「We should hang out!」 說了三次卻沒有下文，於是感到被敷衍。美國的熱情是社交溫度，不是關係承諾。另一個誤判是反方向的：美國人把沉默讀成不贊同，把 「That's interesting」 讀成同意，於是台灣人的保留被解讀為冷漠或反對。兩邊都用自己文化的預設去解讀對方的訊號。",
    disruptionMechanism:
      "美國閒聊的預設是正向、低承諾、高頻率。問 「How are you?」 是招呼不是問候健康，回答 「Good, how about you?」 就完成交換。說 「Let's get together」 是結束語，真正的訊號是具體行動：對方是否主動約時間、是否記得你說過的事、是否在需要時出現。跨文化誤判通常發生在把溫度當成深度，而這兩者在美國是分開運作的：溫度可以很高，深度可以很淺。",
    transitionRisk:
      "其他常見誤判包括：把 「I'll think about it」 當成還有希望（通常是不）；把美國人的直接追問當成挑釁；把東亞式的謙虛或保留當成沒有意見。另一個邊界是沉默：美國人對沉默的容忍度很低，會用 So、Anyway 或 Well 填補空白，台灣人若不熟悉這套填充語，會在對話中不斷被追問 「Are you still there?」",
    newOrder:
      "判斷關係的標準改成行為而非話語：對方是否記得你說過的事、是否在你需要時回訊息、是否介紹你給朋友。回應熱情時用同等溫度但不升級：「That sounds fun, let's see what the schedule looks like.」 當你發現對方一直停在溫度層，就主動給一個具體提案；如果對方仍然沒有行動，就把關係定位在溫度層，不再投入期待。",
    powerGame:
      "跨文化誤判的成本由少數族群承擔。把熱情當承諾的移民會被視為 naïve，把沉默當冷漠的人會被排除在社交圈之外。美國的社交表面溫度是歷史產物：快速的友好是為了讓陌生人社會運作，而不是因為真的想跟你做朋友。台灣人的慢熱在這套系統裡可能被讀成冷淡，而這個誤讀會實際影響工作機會、租屋與推薦。理解這層結構，才能既不失望也不被排除。",
  },
  {
    id: "n10-5",
    dimensionId: "d10",
    title: "模仿口音與玩笑的界限",
    summary: "模仿口音在美國是種族敏感的行為；安全替代是拿自己的口音或自己的經驗開玩笑。",
    confusion: "critical",
    phase: "p4",
    driverTags: [7, 2, 1],
    oldParadigm:
      "台灣人常模仿美國口音或亞洲口音來逗笑，說 「You sound like this」 然後自己笑起來，覺得這是親近的表現。美國文化裡，模仿口音是高度敏感的行為，尤其針對非母語者與少數族裔。台灣人常以為沒有惡意就沒關係，但美國社會判斷的是影響而不是意圖；同一個動作，在不同權力位置上有完全不同的意義。",
    disruptionMechanism:
      "口音模仿的語用功能是把對方的語言能力變成笑點，這在美國會被讀成種族優越感，即使模仿的是自己的族群。安全的替代做法有三種：模仿自己的口音（「I still can't say 'th' without thinking」）、模仿情境而不是人（「That's how I sound ordering coffee」）、或用文字描述。當別人模仿你時，可以用 「I know, right? It's a hard one」 自嘲帶過，或直接設定界線：「I'd rather not be the joke.」",
    transitionRisk:
      "常見誤區是「我沒有惡意所以沒關係」。美國社會對這類行為的判斷標準是效果與脈絡，而不是動機。另一個邊界是對方自嘲時你才可能跟著笑；如果對方正在因為口音被嘲笑，你的笑就會被算進去。還有工作場合：模仿客戶或同事的口音會直接構成 HR 問題，甚至影響雇用與晉升。",
    newOrder:
      "實務原則：想開玩笑就拿自己的口音或自己的經驗開；不確定就問 「Is that okay to joke about?」；被模仿時用 「I'd rather not be the joke, but I know you didn't mean anything by it」 設定界線，同時保留關係。這個句型的好處是它同時做了兩件事：明確表達界限，並且不把對方推到必須道歉的位置。界線與善意可以同時存在，這正是這句話的價值所在。",
    powerGame:
      "口音政治的核心是誰的語言被視為標準。英語母語者可以模仿任何人而不被追究，非母語者模仿別人的口音則是自我貶低。台灣人常以為模仿是親近的表現，實際上在美國它複製了「誰的英語才算正確」的階級。理解這一點，才不會在無意中把自己放進被嘲笑的位置；也才會知道，當別人模仿你時，那不是玩笑，而是一次地位的展示。",
  },
]);
