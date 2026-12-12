export type ChatbotTopic =
  | "greetings"
  | "formations"
  | "pdf"
  | "lives"
  | "payments"
  | "progress"
  | "account-support"
  | "default";

type ChatLanguage = "french" | "arabic" | "darija";

const topicKeywords: Record<ChatbotTopic, string[]> = {
  greetings: ["bonjour", "salut", "bonsoir", "hello", "hi", "salam", "مرحبا", "السلام", "اهلا"],
  formations: ["cours", "formation", "inscription", "inscrire", "rejoindre", "commencer", "course", "enroll", "enrol", "دورة", "دورات", "تكوين", "دروس", "drouss"],
  pdf: ["pdf", "document", "supports", "support de cours", "telecharger", "download", "material", "ressource", "resource", "ملف", "وثائق", "مستند", "موارد", "تحميل", "تنزيل"],
  lives: ["live", "direct", "session", "replay", "rediffusion", "stream", "حصة", "حصص", "جلسة", "مباشر", "تسجيلات", "بث"],
  payments: ["paiement", "payer", "prix", "facture", "finances", "payment", "pay", "billing", "abonnement", "اشتراك", "دفع", "مدفوعات", "رسوم", "فاتورة", "khlest", "khless"],
  progress: ["progression", "progres", "avancement", "suivi", "resume", "reprendre", "lecon", "lesson", "progress", "track", "نتائج", "تقدم", "متابعة", "ta9adom", "ntbe3"],
  "account-support": ["compte", "connexion", "connecter", "login", "account", "password", "mot de passe", "aide", "contact", "assistance", "مساعدة", "حساب", "تسجيل الدخول", "كلمة المرور", "دعم"],
  default: [],
};

const responses: Record<ChatbotTopic, Record<ChatLanguage, string>> = {
  greetings: {
    french: "Bonjour ! Je suis l’assistant de démonstration Mosta9balek. Que souhaitez-vous découvrir ?",
    arabic: "مرحباً! أنا المساعد التجريبي لمنصة Mosta9balek. ما الذي ترغب في معرفته؟",
    darija: "Salam! Ana assistant de démonstration dyal Mosta9balek. Chno bghiti t3ref?",
  },
  formations: {
    french: "Dans votre espace Étudiant, ouvrez « Mes formations » pour retrouver vos cours. Pour commencer, choisissez une formation puis ouvrez sa première leçon.",
    arabic: "افتح قسم «تكويناتي» في مساحة الطالب للعثور على دوراتك. ابدأ باختيار دورة ثم افتح الدرس الأول.",
    darija: "F espace Étudiant, dkhol l « Mes formations » bach tl9a drouss dyalek. Khtar formation w bda b awal leçon.",
  },
  pdf: {
    french: "Les PDF et autres supports se trouvent dans les ressources de chaque formation ou séance. Ouvrez le cours concerné pour les consulter et les télécharger.",
    arabic: "تجد ملفات PDF والموارد ضمن قسم الموارد في كل دورة أو حصة. افتح الدرس المعني لعرض الملفات وتنزيلها.",
    darija: "Les PDF w supports kaynin f ressources dyal kol formation ola séance. 7ell cours li bghiti bach tchofhom w ttelechargihom.",
  },
  lives: {
    french: "Les prochaines sessions en direct et leurs replays sont accessibles dans « Sessions Live ». Ouvrez une session pour voir ses détails et ses ressources.",
    arabic: "تجد الحصص المباشرة القادمة والتسجيلات في قسم «الحصص المباشرة». افتح الحصة للاطلاع على تفاصيلها ومواردها.",
    darija: "Les prochaines sessions w les replays kaynin f « Sessions Live ». 7ell session bach tchof détails w ressources dyalha.",
  },
  payments: {
    french: "Les informations de paiement et d’accès à vos formations sont disponibles dans la rubrique « Finances » de votre espace.",
    arabic: "تجد معلومات الدفع والوصول إلى دوراتك في قسم «المالية» ضمن حسابك.",
    darija: "Ma3lomat dyal paiement w l’accès l formations dyalek kaynin f rubrique « Finances ».",
  },
  progress: {
    french: "Votre progression apparaît dans le tableau de bord et dans chaque formation. Ouvrez une leçon en cours pour la reprendre et consulter votre avancement.",
    arabic: "يظهر تقدمك في لوحة الطالب وداخل كل دورة. افتح درساً قيد التعلّم لمتابعته والاطلاع على تقدمك.",
    darija: "Ta9adom dyalek kayban f tableau de bord w f kol formation. 7ell leçon li bditiha bach tkmlha w tchof fin wselti.",
  },
  "account-support": {
    french: "Pour accéder à votre espace, choisissez « Connexion » puis utilisez les informations de votre compte. Pour obtenir de l’aide, indiquez votre question à l’équipe support.",
    arabic: "للدخول إلى حسابك، اختر «تسجيل الدخول» واستخدم معلومات حسابك. للحصول على المساعدة، أرسل سؤالك إلى فريق الدعم.",
    darija: "Bach dkhol l espace dyalek, khtar « Connexion » w dkhel ma3lomat compte. Ila 7tajti mosa3ada, sifet sou2alek l support.",
  },
  default: {
    french: "Je suis l’assistant de démonstration Mosta9balek. Vous pouvez me poser une question sur les formations, les PDF, les sessions Live, les paiements ou votre progression.",
    arabic: "أنا المساعد التجريبي لمنصة Mosta9balek. يمكنك سؤالي عن الدورات أو ملفات PDF أو الحصص المباشرة أو الدفع أو تقدمك.",
    darija: "Ana assistant de démonstration dyal Mosta9balek. T9der tsowelni 3la formations, PDF, sessions Live, paiements ola ta9adom dyalek.",
  },
};

function normalizeMessage(message: string) {
  return message
    .toLocaleLowerCase("fr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getLanguage(message: string): ChatLanguage {
  if (/[\u0600-\u06ff]/u.test(message)) return "arabic";
  if (/\b(wach|bghit|fin|kifach|chno|3lach|kidayr|bghina)\b/i.test(message)) return "darija";
  return "french";
}

function getTopic(message: string): ChatbotTopic {
  const question = normalizeMessage(message);
  const matches = (keywords: string[]) => keywords.some((keyword) => question.includes(keyword));
  const priority: ChatbotTopic[] = ["pdf", "lives", "payments", "progress", "formations", "account-support"];
  const asksForHelp = ["support", "contact", "contacter", "aide", "assistance", "help"].some((keyword) => question.includes(keyword));
  const asksForMaterials = ["pdf", "document", "support de cours", "supports", "telecharger", "download", "material", "ressource", "resource"].some((keyword) => question.includes(keyword));

  if (asksForHelp && !asksForMaterials) return "account-support";
  for (const topic of priority) {
    if (matches(topicKeywords[topic])) return topic;
  }
  return matches(topicKeywords.greetings) ? "greetings" : "default";
}

export function getBotResponse(message: string): string {
  return responses[getTopic(message)][getLanguage(message)];
}

function getQuestionMode(question: string) {
  const text = normalizeMessage(question);
  if (text.includes("combien") || text.includes("ch7al") || text.includes("duree")) return "duration";
  if (text.includes("ou ") || text.includes("where") || text.includes("fin ") || text.includes("أين") || text.includes("فين")) return "where";
  if (text.includes("comment") || text.includes("how") || text.includes("kifach") || text.includes("كيف") || text.includes("wach") || text.includes("wash") || text.includes("هل")) return "how";
  return "general";
}

function getTopicFocus(question: string, topic: ChatbotTopic, language: ChatLanguage) {
  const text = normalizeMessage(question);
  if (topic === "formations") {
    if (text.includes("pdf")) return language === "arabic" ? "ملفات PDF الخاصة بالدروس" : language === "darija" ? "les PDF dyal drouss" : "les PDF de mes cours";
    if (text.includes("formation")) return language === "arabic" ? "هذه الدورة" : language === "darija" ? "had formation" : "cette formation";
    return language === "arabic" ? "دروسي" : language === "darija" ? "drouss dyali" : "mes cours";
  }
  if (topic === "lives") {
    if (text.includes("replay") || text.includes("rediffusion")) return language === "arabic" ? "التسجيلات" : "les replays";
    return language === "arabic" ? "الحصة المباشرة القادمة" : language === "darija" ? "live jaya" : "la prochaine session en direct";
  }
  if (topic === "progress") {
    if (text.includes("devoir") || text.includes("examen") || text.includes("resultat")) return language === "arabic" ? "نتائج الفروض" : language === "darija" ? "natayej dyal devoirat" : "mes résultats aux devoirs";
    return language === "arabic" ? "تقدمي" : language === "darija" ? "ta9adom dyali" : "ma progression";
  }
  if (topic === "payments") {
    if (text.includes("abonnement")) return language === "arabic" ? "اشتراكي" : language === "darija" ? "abonnement dyali" : "mon abonnement";
    return language === "arabic" ? "عملية الدفع" : language === "darija" ? "paiement dyali" : "mon paiement";
  }
  return question.trim() || "Mosta9balek";
}

function getFocusPhrase(message: string) {
  const stopWords = new Set([
    "comment", "pour", "quoi", "quand", "ou", "est", "ce", "que", "je", "peux",
    "mon", "ma", "mes", "dans", "de", "des", "du", "la", "le", "les", "un", "une",
    "sur", "avec", "the", "how", "can", "i", "my", "where", "what", "is", "a", "to",
  ]);
  const words = normalizeMessage(message)
    .replace(/[؟?.,!،؛:«»"'()]/g, " ")
    .split(/\s+/)
    .filter((word) => word && !stopWords.has(word));
  return words.slice(-4).join(" ") || message.trim() || "Mosta9balek";
}

export function getBotSuggestions(message: string, answer: string): string[] {
  const language = getLanguage(message);
  const questionTopic = getTopic(message);
  const responseTopic = (Object.keys(responses) as ChatbotTopic[])
    .find((topic) => responses[topic][language] === answer);
  const topic = questionTopic === "default" ? responseTopic ?? "default" : questionTopic;
  const mode = getQuestionMode(message);
  const focus = getTopicFocus(message, topic, language);

  if (!message.trim() || topic === "greetings") {
    if (language === "arabic") return ["ما الخدمات التي تقدمها المنصة؟", "كيف أختار فضائي كمستخدم؟", "كيف أبدأ دورة؟"];
    if (language === "darija") return ["Chno lfonctionnalités li kayna f plateforme?", "Kifach nkhtar l'espace dyali?", "Kifach nbda formation?"];
    return ["Quelles fonctionnalités propose la plateforme ?", "Comment choisir mon espace utilisateur ?", "Comment commencer une formation ?"];
  }

  if (topic === "pdf") {
    if (language === "arabic") return ["كيف أنزّل ملفات PDF الخاصة بالدروس؟", "أين أجد موارد الحصة؟", "هل يمكنني فتح الملفات على الهاتف؟"];
    if (language === "darija") return ["Kifach nhbet les PDF dyal cours?", "Fin nl9a supports dyal séance?", "N9der n7ell documents f téléphone?"];
    return mode === "how"
      ? ["Puis-je consulter les PDF sur mobile ?", "Comment retrouver le document d’une séance ?", "Puis-je télécharger les supports hors ligne ?"]
      : ["Où télécharger les PDF de mes cours ?", "Quels supports sont disponibles par séance ?", "Comment ouvrir un document PDF ?"];
  }

  if (topic === "formations") {
    if (language === "arabic") return mode === "how"
      ? [`كيف أستفيد أكثر من ${focus}؟`, `هل يمكن تنزيل الموارد المرتبطة بـ ${focus}؟`, `ما الوحدات التي أبدأ بها في ${focus}؟`]
      : [`كيف أصل إلى ${focus}؟`, `ما الموارد المرتبطة بـ ${focus}؟`, `كيف أتابع تقدمي في ${focus}؟`];
    if (language === "darija") return mode === "how"
      ? [`Kifach nstafed kter mn ${focus}?`, `N9der nhbet les ressources dyal ${focus}?`, `B ach men leçon nbda f ${focus}?`]
      : [`Kifach nwsel l ${focus}?`, `Fin nl9a les ressources dyal ${focus}?`, `Kifach ntbe3 ta9adom dyali f ${focus}?`];
    if (focus === "les PDF de mes cours") return ["Comment ouvrir les PDF sur mobile ?", "Puis-je télécharger les supports hors ligne ?", "À quelles leçons correspondent ces PDF ?"];
    return mode === "how"
      ? [`Quels chapitres sont inclus dans ${focus} ?`, `Comment savoir si j’ai terminé ${focus} ?`, `Puis-je télécharger les supports de ${focus} ?`]
      : [`Comment accéder à ${focus} ?`, `Où retrouver les ressources liées à ${focus} ?`, `Comment suivre mon avancement dans ${focus} ?`];
  }

  if (topic === "lives") {
    if (language === "arabic") {
      if (focus === "التسجيلات") return ["كيف أشاهد التسجيلات؟", "كم تبقى التسجيلات متاحة؟", "أين أجد الملفات المرتبطة بالتسجيلات؟"];
      return [`كيف أنضم إلى ${focus}؟`, `أين أجد التسجيل أو الملفات المرتبطة بـ ${focus}؟`, `هل يبقى تسجيل ${focus} متاحاً بعد الحصة؟`];
    }
    if (language === "darija" && focus === "les replays") {
      return mode === "how"
        ? ["N9der nhbet replay bach ntferrej fih bla internet?", "Wash chat dyal live kayban m3a replay?", "Kifach nbedel qualité dyal vidéo f replay?"]
        : ["Kifach nferrej f les replays?", "Ch7al kayb9aw disponibles?", "Fin nl9a documents li m3a replay?"];
    }
    if (language === "darija") return [`Kifach ndkhol l ${focus}?`, `Fin nl9a replay w documents dyal ${focus}?`, `Wash kayb9a replay dyal ${focus} disponible?`];
    if (focus === "les replays" && mode === "how") return ["Puis-je télécharger les replays pour les revoir hors ligne ?", "Le chat du live est-il conservé avec le replay ?", "Puis-je changer la qualité vidéo pendant un replay ?"];
    if (focus === "les replays") return ["Comment consulter les replays ?", "Combien de temps les replays restent-ils disponibles ?", "Où trouver les documents liés aux replays ?"];
    return [`Comment rejoindre ${focus} ?`, `Où consulter le replay ou les documents liés à ${focus} ?`, `Le replay de ${focus} sera-t-il disponible ensuite ?`];
  }

  if (topic === "payments") {
    if (language === "arabic") return [`أين أجد تفاصيل ${focus}؟`, `كيف أتأكد من تفعيل الوصول بعد ${focus}؟`, "ما وسائل الدفع المتاحة؟"];
    if (language === "darija") return [`Fin nl9a détails dyal ${focus}?`, `Kifach nt2eked belli l’accès tfa3el mlli khlset ${focus}?`, "Chno homa les moyens de paiement?"];
    return mode === "how"
      ? [`Comment vérifier l’accès après ${focus} ?`, "Quels moyens de paiement sont proposés ?", `Où télécharger le reçu de ${focus} ?`]
      : [`Où consulter les détails de ${focus} ?`, `Comment vérifier l’accès après ${focus} ?`, `Que faire si ${focus} est refusé ?`];
  }

  if (topic === "progress") {
    if (language === "arabic") return [`أين أتابع ${focus}؟`, `ما الدروس التي تؤثر على ${focus}؟`, "ما الخطوة التالية لتحسين تقدمك؟"];
    if (language === "darija") return [`Fin nchof ${focus}?`, `Chno kay2eter 3la ${focus}?`, `Chno ndir daba bach n7ssen ${focus}?`];
    return mode === "how"
      ? [`Quelles actions peuvent améliorer ${focus} ?`, `Les devoirs influencent-ils ${focus} ?`, `Comment comparer ${focus} d’une semaine à l’autre ?`]
      : [`Où consulter ${focus} ?`, `Quels éléments influencent ${focus} ?`, `Quelle étape suivre pour améliorer ${focus} ?`];
  }

  if (topic === "account-support") {
    if (language === "arabic") return ["كيف أستعيد كلمة المرور؟", "أين أجد إعدادات حسابي؟", "كيف أتواصل مع فريق الدعم؟"];
    if (language === "darija") return ["Kifach nrecuperi mot de passe?", "Fin nl9a paramètres dyal compte?", "Kifach ntwasel m3a support?"];
    return ["Comment réinitialiser mon mot de passe ?", "Où trouver les paramètres de mon compte ?", "Comment contacter l’équipe support ?"];
  }

  const focusPhrase = getFocusPhrase(message);
  if (language === "arabic") return [`هل يمكنك شرح «${focusPhrase}» أكثر؟`, `أين أجد معلومات «${focusPhrase}» في حسابي؟`, `ما الخطوة التالية بخصوص «${focusPhrase}»؟`];
  if (language === "darija") return [`T9der twde7 lia «${focusPhrase}» ktar?`, `Fin nl9a ma3lomat 3la «${focusPhrase}» f espace dyali?`, `Chno l’étape jaya bnisba لـ «${focusPhrase}»?`];
  return [`Peux-tu préciser les étapes concernant «${focusPhrase}» ?`, `Où retrouver les informations sur «${focusPhrase}» dans mon espace ?`, `Quelle est la prochaine étape pour «${focusPhrase}» ?`];
}
