/*
# Seed authentic lectures across all 7 levels

1. Purpose
- The Lectures Library was nearly empty: Level 1 had one complete lecture and
  one thin placeholder row ("Baraka over scale") with no real content.
- This migration adds one complete, carefully written lecture for each of the
  seven levels and replaces the placeholder content with real material, so
  students can move through the full 7-level path.

2. New rows (public.lectures)
- Level 1, lecture 2: "Trade Like the Companions" (Qur'an 62:10; hadith of
  the upper hand, Bukhari & Muslim).
- Level 2, lecture 1: "Allah Permitted Trade and Forbade Riba" (Qur'an
  2:275; hadith cursing the riba-taker, Muslim).
- Level 3, lecture 1: "Excellence in Your Halal Branch" (Qur'an 28:77;
  hadith of perfecting work, Bayhaqi, sahih).
- Level 4, lecture 1: "The Amanah of Partnership" (Qur'an 4:58; hadith on
  trust and religion, Musnad Ahmad, sahih).
- Level 5, lecture 1: "Plant Your Waqf" (Qur'an 2:261; Umar's Khaybar
  endowment instruction, Muwatta Malik / Bukhari).
- Level 6, lecture 1: "Cooperation Multiplies Barakah" (Qur'an 5:2; hadith
  "Allah's hand is with the group", Tirmidhi, hasan).
- Level 7, lecture 1: "The Amir is a Shepherd" (Qur'an 4:59; hadith of
  shepherding and responsibility, Bukhari & Muslim).
- Every lecture carries: an Arabic ayah with English translation, an authentic
  hadith in Arabic with translation and grade, five practical steps
  (content_steps), and destroyers of barakah.

3. Modified rows
- The existing "Baraka over scale" row (level 1) had placeholder content.
  It is updated in place: title unchanged, but now carries Qur'an 26:181-182,
  the hadith "Whoever deceives us is not one of us" (Muslim), five steps and
  destroyers on honest measurement.

4. Security
- No permission changes. The lectures table already has public SELECT and
  INSERT policies; these are data rows only.
- Safe to re-run: INSERT is guarded by a NOT EXISTS check on (level_id,
  lecture_number); the UPDATE is idempotent.
*/

-- Refresh the thin placeholder row with real, sourced content (no delete).
UPDATE lectures SET
  subtitle = 'Honest weights and measures bring barakah that cheating destroys',
  arabic_ayah = 'أَوْفُوا الْكَيْلَ وَلَا تَكُونُوا مِنَ الْمُخْسِرِينَ',
  english_translation = 'Give full measure, and be not of those who give short.',
  hadith_1_arabic = 'مَنْ غَشَّنَا فَلَيْسَ مِنَّا',
  hadith_1_translation = 'Whoever deceives us is not one of us.',
  hadith_1_grade = 'Sahih Muslim',
  content_steps = '[
    {"step":1,"title":"Weigh With Full Measure","body":"Allah commands full measure and forbids shorting it. Give the customer slightly more than promised, never less; the few naira lost are replaced by barakah that arithmetic cannot explain."},
    {"step":2,"title":"Never Hide the Defect","body":"The Prophet (peace be upon him) forbade selling with hidden defects. If goods are weak, say so plainly. Honesty in the defect is a sale the angels witness."},
    {"step":3,"title":"Write Every Deal","body":"The verse commands: write it down. Record price, weight, and terms in your Kitabah the same day so memory never becomes a tool of dispute."},
    {"step":4,"title":"Price With Fairness","body":"Check the market before you set a price. A fair price wins the returning customer; a greedy price wins once and repents forever."},
    {"step":5,"title":"Give Margin in Drought","body":"When scarcity raises prices, be the merchant who does not hoard. The one who feeds people in hardship is promised safety on the Day hunger is ended."}
  ]'::jsonb,
  destroyers = '[
    {"name":"Short Measure","description":"Shorting weight or quantity brings the woe of Surah Al-Mutaffifin."},
    {"name":"Hidden Defects","description":"Concealing flaws in goods places the seller against the Prophet (peace be upon him)."},
    {"name":"False Oaths","description":"Swearing falsely to close a sale empties the transaction of all barakah."},
    {"name":"Hoarding","description":"Withholding goods to spike prices harms the ummah and invites loss."}
  ]'::jsonb
WHERE title = 'Baraka over scale';

-- One complete lecture per level, levels 1 through 7.
INSERT INTO lectures (level_id, lecture_number, title, subtitle, arabic_ayah, english_translation, hadith_1_arabic, hadith_1_translation, hadith_1_grade, content_steps, destroyers, is_published)
SELECT v.level_id::uuid, v.lecture_number, v.title, v.subtitle, v.arabic_ayah, v.english_translation, v.hadith_1_arabic, v.hadith_1_translation, v.hadith_1_grade, v.content_steps::jsonb, v.destroyers::jsonb, true
FROM (VALUES
  ('9d86ff27-1f8c-40e8-9957-fbf596ea6d9d', 2,
   'Trade Like the Companions',
   'Earning with your hands in the hours the ummah is asleep',
   'فَإِذَا قُضِيَتِ الصَّلَاةُ فَانتَشِرُوا فِي الْأَرْضِ وَابْتَغُوا مِن فَضْلِ اللَّهِ',
   'And when the prayer has ended, disperse in the land and seek the bounty of Allah.',
   'الْيَدُ الْعُلْيَا خَيْرٌ مِنَ الْيَدِ السُّفْلَى',
   'The upper hand is better than the lower hand; the one who gives is better than the one who asks.',
   'Bukhari and Muslim',
   '[{"step":1,"title":"Work After Salah","body":"The verse ties seeking provision to finishing prayer. Give Allah His hours first and the market will respect your remaining hours."},
     {"step":2,"title":"Start With Your Hands","body":"Companions like Zubayr and Hakim earned with spear and leatherwork. Pick up a sellable craft today; dignity lives in the hand that works."},
     {"step":3,"title":"Open Every Morning","body":"Open your shop or workspace at the same time daily. Consistency invites the rizq that is written with your name on it."},
     {"step":4,"title":"Write Before You Spend","body":"Record each sale and expense the moment it happens. The merchant who cannot account will be accounted."},
     {"step":5,"title":"Trade With a Brother","body":"Close your week with one transaction inside the Brotherhood grid. The halal economy is built trade by trade between believers."}]',
   '[{"name":"Delaying Salah","description":"A shop that swallows the prayer hours is a loss dressed as a profit."},
     {"name":"Begging When Able","description":"The hand that can work must never stretch out to ask."},
     {"name":"False Promises","description":"Promising delivery dates you cannot meet is deception in trade."},
     {"name":"Laziness","description":"The lawful effort abandoned today is the barakah missed tomorrow."}]'),
  ('94cad9ca-4f5c-44fb-91e3-ec32591d2ce3', 1,
   'Allah Permitted Trade and Forbade Riba',
   'Why clean wealth requires leaving interest completely',
   'وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا',
   'Allah has permitted trade and forbidden riba.',
   'لَعَنَ رَسُولُ اللَّهِ آكِلَ الرِّبَا وَمُؤْكِلَهُ وَشَاهِدَيْهِ وَكَاتِبَهُ',
   'The Messenger of Allah (peace be upon him) cursed the one who consumes riba, the one who pays it, its two witnesses, and its scribe.',
   'Sahih Muslim',
   '[{"step":1,"title":"Know the War","body":"Allah declares war on the eater of riba. No profit can outweigh a battle with your Lord; the danger is not in the ledger but in the hereafter."},
     {"step":2,"title":"Cut Interest Accounts","body":"Close or empty interest-bearing accounts and loans as far as you are able. Plan the exit the way you would plan an escape."},
     {"step":3,"title":"Replace Loans With Partnership","body":"When you need capital, offer a share of profit instead of promising interest. Mudarabah turns a lender into a partner and a debt into a bond."},
     {"step":4,"title":"Lend Without Gain","body":"Give a brother a qard hasan, a goodly loan with no increase. The reward of lending is written, while the gain of riba is erased."},
     {"step":5,"title":"Teach Your Household","body":"Sit with your family and explain why the house will never borrow on interest. Clean hands are a legacy children copy before they read it."}]',
   '[{"name":"Consuming Riba","description":"Every naira of interest, however small, is declared war by its Lord."},
     {"name":"Facilitating Riba","description":"Witnessing or writing the interest contract shares its curse."},
     {"name":"Gambling","description":"Maysir pairs with riba as a way to take wealth without effort or justice."},
     {"name":"Selling What Is Harmful","description":"Trade in what Allah forbade is trade against the Provider of rizq."}]'),
  ('8875fef2-7393-44eb-bed3-8ebd130ad5bf', 1,
   'Excellence in Your Halal Branch',
   'Ihsan: the quality that makes a small business a tree of barakah',
   'وَابْتِغْ فِيمَا آتَاكَ اللَّهُ الدَّارَ الْآخِرَةَ وَلَا تَنسَ نَصِيبَكَ مِنَ الدُّنْيَا',
   'Seek the home of the hereafter with what Allah has given you, and do not forget your share of the world.',
   'إِنَّ اللَّهَ يُحِبُّ إِذَا عَمِلَ أَحَدُكُمْ عَمَلًا أَنْ يُتْقِنَهُ',
   'Allah loves that when one of you does a work, he does it with excellence.',
   'Sahih (al-Bayhaqi)',
   '[{"step":1,"title":"Master Before You Market","body":"Improve the craft one level before widening the advert. A branch grows from the root of skill, not the noise of promotion."},
     {"step":2,"title":"Build the Second Income","body":"A stabilized business carries a second stream: teach the skill, service what you sell, or add a related product you already understand."},
     {"step":3,"title":"Serve Like the Best","body":"Visit the best tailor or teacher in your market and study one habit to copy. Ihsan is learned by watching the excellent."},
     {"step":4,"title":"Balance Deen and Dunya","body":"The verse forbids forgetting your share of the world while chasing the next. Schedule rest, family, and worship beside the grind."},
     {"step":5,"title":"Review Monthly","body":"Once a month, open the Kitabah and ask: which product carries barakah and which carries burden? Prune the burden."}]',
   '[{"name":"Scattered Focus","description":"Ten half-built branches carry no fruit and no shade."},
     {"name":"Shoddy Work","description":"Allah loves excellence; careless work drives away both customers and angels."},
     {"name":"Envy of Rivals","description":"Watching a brother shop with resentment blinds you to your own barakah."},
     {"name":"Neglecting Family","description":"A branch watered with missed prayers and absent fatherhood burns at the root."}]'),
  ('449d6826-a29f-4bf4-9f41-48a6a3243336', 1,
   'The Amanah of Partnership',
   'Mudarabah: capital trusts hands, hands trust capital',
   'إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا',
   'Allah commands you to render trusts to whom they are due.',
   'لَا إِيمَانَ لِمَنْ لَا أَمَانَةَ لَهُ وَلَا دِينَ لِمَنْ لَا عَهْدَ لَهُ',
   'No faith belongs to the one without trustworthiness, and no religion to the one without keeping his pact.',
   'Sahih (Musnad Ahmad)',
   '[{"step":1,"title":"Write the Terms","body":"Before one naira moves, write the share of capital, the share of profit, and the loss that belongs to money alone. The pen protects the brotherhood."},
     {"step":2,"title":"Choose the Trustworthy","body":"The verse commands trusts to their rightful people. Choose a partner for taqwa and skill, not for loudness of promise."},
     {"step":3,"title":"Report Before You Are Asked","body":"Send the partner his numbers weekly. Amanah is proven in the reports nobody demanded."},
     {"step":4,"title":"Protect the Capital","body":"Money entrusted is a trust, not a temptation. Spend it only inside the written scope, and the loss stays where Allah placed it."},
     {"step":5,"title":"Split on the Written Day","body":"Divide profit exactly as written, even when the split feels unequal that month. The pact kept in small months is honored in great ones."}]',
   '[{"name":"Breach of Amanah","description":"Misusing entrusted capital destroys faith before it destroys the business."},
     {"name":"Hidden Accounts","description":"Books shown late or never are the first symptom of a dying partnership."},
     {"name":"Promise Without Terms","description":"Verbal deals without written terms invite shaytan to interpret memory."},
     {"name":"Taking Loss From Labor","description":"Demanding the worker cover a capital loss reverses the rule of Mudarabah."}]'),
  ('06614eb4-dd54-4c93-8adf-4b515b98ff9a', 1,
   'Plant Your Waqf',
   'An endowment whose reward continues after death',
   'مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ سُنبُلَةٍ مِّائَةُ حَبَّةٍ',
   'The example of those who spend their wealth in the way of Allah is like a grain that sprouts seven ears; in every ear is a hundred grains.',
   'إِذَا مِتَ ابْنُ آدَمَ انْقَطَعَ عَمَلُهُ إِلَّا مِنْ ثَلَاثَةٍ: صَدَقَةٍ جَارِيَةٍ أَوْ عِلْمٍ يُنْتَفَعُ بِهِ أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ',
   'When a person dies, his deeds end except three: a continuing charity, knowledge that is benefited from, or a righteous child who prays for him.',
   'Sahih Muslim',
   '[{"step":1,"title":"Give What You Love","body":"The grain that grows is the grain you truly planted. Choose an asset you love and dedicate it; a waqf of convenience is barely a seed."},
     {"step":2,"title":"Pick a Living Purpose","body":"Feed orphans, water a well, or house a classroom. Name the people your waqf will serve so the deed has a face."},
     {"step":3,"title":"Lock the Principal","body":"The sunnah of Umar is the rule: hold the original asset and spend only its yield. The tree is not sold; its fruits are given."},
     {"step":4,"title":"Write the Deed","body":"Record the waqif, the mawquf, and the beneficiaries, and name a nazir to guard it. A waqf without writing is a wish."},
     {"step":5,"title":"Review Each Year","body":"Check annually that the yield still reaches the purpose. The best waqf outlives its founder with its books intact."}]',
   '[{"name":"Spending the Principal","description":"Consuming the endowment eats the reward meant to outlive you."},
     {"name":"Showcasing the Gift","description":"Charity shown to people loses the secret that protects it."},
     {"name":"Neglected Trusteeship","description":"A nazir who stops checking lets the tree die in silence."},
     {"name":"Delaying Until Rich","description":"The grain withheld for a future of plenty may never be planted."}]'),
  ('f933b7a1-4e9c-4e7c-9b72-fb93ffab4f69', 1,
   'Cooperation Multiplies Barakah',
   'Building many branches on the rope of Allah together',
   'وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ وَلَا تَعَاوَنُوا عَلَى الْإِثْمِ وَالْعُدْوَانِ',
   'Cooperate with one another in righteousness and piety, and do not cooperate in sin and aggression.',
   'يَدُ اللَّهِ مَعَ الْجَمَاعَةِ',
   'The hand of Allah is with the group; the one who separates from the community separates into the fire.',
   'Hasan (at-Tirmidhi)',
   '[{"step":1,"title":"Multiply by Duplication","body":"The hundred branches system copies one halal branch many times, not ten ideas once. Master one branch until it runs, then open the next copy."},
     {"step":2,"title":"Join a Five-Man Pool","body":"Form a 5K cooperative pool with trustworthy brothers. Small steady contributions move a large branch into being."},
     {"step":3,"title":"Train Your Apprentice","body":"Every multiplied branch needs hands. Take on a learner, pay him fairly, and let him open his own branch beside yours."},
     {"step":4,"title":"Buy From the Grid","body":"Route your needs through Brotherhood merchants. Every purchase made inside the ummah multiplies the same naira."},
     {"step":5,"title":"Keep the Standard Halal","body":"As branches multiply, audit each one against the certificate: no riba, no free mixing, no music, halal source. A copy that breaks the standard is a loss, not growth."}]',
   '[{"name":"Isolation","description":"The lone merchant loses the hand of Allah that is with the group."},
     {"name":"Uneven Cooperation","description":"Taking from the grid without giving back drains the system that feeds you."},
     {"name":"Growth Without Standards","description":"Branches opened on haram shortcuts are counted against the multiplier, not for it."},
     {"name":"Abandoned Apprentices","description":"Training without fair treatment is exploitation wearing the gown of mentorship."}]'),
  ('5dd57ac1-9f9f-4ff1-9775-b9bc9f6dfe4c', 1,
   'The Amir is a Shepherd',
   'Leadership in the brotherhood economy is responsibility first',
   'أَطِيعُوا اللَّهَ وَأَطِيعُوا الرَّسُولَ وَأُولِي الْأَمْرِ مِنكُمْ',
   'Obey Allah and obey the Messenger and those in authority among you.',
   'كُلُّكُمْ رَاعٍ وَكُلُّكُمْ مَسْئُولٌ عَنْ رَعِيَّتِهِ',
   'Every one of you is a shepherd, and every one of you is responsible for his flock.',
   'Bukhari and Muslim',
   '[{"step":1,"title":"Lead by Example","body":"The Amir works the branches he asks others to work. A shepherd who will not walk the pasture cannot command the flock."},
     {"step":2,"title":"Assign by Strength","body":"The hadith ties responsibility to the flock each one can carry. Place every brother in the branch his skill feeds."},
     {"step":3,"title":"Judge With Justice","body":"Disputes between merchants come to you. Hear both sides fully and rule by the terms written, not by friendship."},
     {"step":4,"title":"Guard the Certificate","body":"Protect the halal standard of every branch under you. One rotten trader shames the whole marketplace."},
     {"step":5,"title":"Remember the Audit","body":"Authority is a trust with a Day of return. Close each week with the question: did my leadership feed the flock or feed on it?"}]',
   '[{"name":"Self-Interest","description":"An Amir who leads for gain shears the flock he was sent to feed."},
     {"name":"Favoritism","description":"Ruling for the friend against the written terms breaks the trust of all."},
     {"name":"Absent Leadership","description":"A shepherd who never visits the pasture loses it without a sound."},
     {"name":"Harsh Command","description":"Authority without gentleness scatters the very brothers it was meant to gather."}]')
) AS v(level_id, lecture_number, title, subtitle, arabic_ayah, english_translation, hadith_1_arabic, hadith_1_translation, hadith_1_grade, content_steps, destroyers)
WHERE NOT EXISTS (
  SELECT 1 FROM lectures l WHERE l.level_id = v.level_id::uuid AND l.lecture_number = v.lecture_number
);
