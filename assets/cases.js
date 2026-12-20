/* Original study drafts. Each source pairs a locator with the narrow claim it supports.
   In each drill, the first choice is the key. The interface shuffles choices per attempt. */
const bible = 'https://bible.usccb.org/bible/';
const ccc = 'https://www.vatican.va/content/catechism/en/';
const wcf = 'https://www.opc.org/WCF-WIP.html';
const trinity = ccc+'part_one/section_two/chapter_one/article_1/paragraph_2_the_father.html';
const nicaea = 'https://www.vatican.va/roman_curia/congregations/cfaith/cti_documents/rc_cti_doc_20250403_1700-nicea_en.html';
const source = (title,href,note) => ({title,href,note});
const verse = (title,where,note) => source(title,bible+where,note);
const cases = [
{
 id:'peter', tag:'The Papacy', group:'Christian dialogue', icon:'key', keywords:'satan peter rock petros papacy papal authority pope matt 16:18 matthew 16:23 infallible catholic roman keys rebuke church',
 title:'If Peter is the rock, why did Jesus call him Satan?',
 objection:'If Peter could oppose the very purpose of Christ’s mission, why should anyone take him as a foundation for the Church?',
 hinge:'Does a personal failure cancel a commission?',
 brief:'Peter was wrong about the Cross. Jesus tells us exactly what he was wrong about in Matthew 16:21–23. Where does Jesus take back the keys he promised in verses 18–19? After the Resurrection he still tells Peter to tend his flock.',
 sharp:'Peter tried to talk Jesus out of the Cross. That explains the rebuke. Now which verse says Jesus asked for the keys back?',
 long:'Start by conceding the force of the rebuke. Peter has confessed Jesus as Messiah, yet he resists what being the Messiah entails. Matthew puts both moments in the same scene. Jesus addresses Peter personally when he promises the keys, and personally corrects him when he opposes the Passion. The second exchange never revokes the first. John 21 then shows the risen Christ entrusting his sheep to Peter. A critic can still dispute succession or how the office works. Those questions need their own arguments.',
 views:'Catholics see a distinctive pastoral office in Peter. The Orthodox Presbyterian Church’s Westminster Confession rejects papal headship. That difference is real even if both readers agree that Peter failed.',
 limit:'This answers the objection from Peter’s failure. To argue that his office continues in Rome, you need a further case for succession.',
 ask:'But isn’t a pope supposed to be infallible?',
 reply:'Catholic teaching concerns a definitive act by the pope as universal shepherd teaching faith or morals. Peter’s attempt to dissuade Jesus meets none of those conditions. Personal sinlessness would be a different claim.',
 refs:[verse('Matthew 16:13–23','matthew/16','Read both conversations. The promise concerns the keys. The rebuke concerns Peter’s resistance to the Passion.'),verse('John 21:15–17','john/21','After the Resurrection, Jesus entrusts his sheep to Peter.'),source('CCC 880–881','https://www.usccb.org/sites/default/files/flipbooks/catechism/235/','Catholic teaching on Peter’s role among the apostles and the keys.'),source('CCC 891','https://www.usccb.org/sites/default/files/flipbooks/catechism/237/','The conditions for a definitive teaching on faith or morals.'),source('Westminster Confession 25.6',wcf,'The Orthodox Presbyterian Church presents the Reformed objection to papal headship in its own words.')],
 quiz:[
 ['What is Jesus correcting in Matthew 16:23?','Peter’s refusal to accept the coming Passion.','Peter’s earlier confession of Jesus as Messiah.','Peter’s claim that only he can bind and loose.','Read verses 21–22. The rebuke immediately follows Peter’s protest about Jesus suffering and dying.'],
 ['What can John 21 establish in this exchange?','Peter still receives pastoral responsibility after his failures.','Jesus spells out how the next holder of Peter’s office is chosen.','Peter is protected against every future error in judgement.','John 21:15–17 shows a pastoral commission. Succession and the limits of infallibility require further evidence.']]
},
{
 id:'john',tag:'The Trinity',group:'Biblical interpretation',icon:'trinity',keywords:'jesus only true god sent god prayer father john 17:3 trinity jehovah witnesses deity divine divinity son john 20:28',
 title:'Does John 17:3 exclude Jesus from being God?',
 objection:'Jesus identifies the Father as the only true God and himself as the one sent. Why would anyone include the sender and the one sent in the same divine identity?',
 hinge:'Does being distinct from the Father require a different divine nature?',
 brief:'Catholics affirm that the Father is the only true God. The question is whether the Son is another god or shares the one divine nature. John distinguishes the Son from the Father, yet he also has Thomas address Jesus as his Lord and God. A reading of John 17:3 must account for John 20:28 too.',
 sharp:'John wrote chapter 20 as well. If John 17:3 settles that Jesus cannot be God, why does Thomas address Jesus as his God three chapters later?',
 long:'Grant the distinction in the prayer. Jesus speaks to the Father and goes on to speak of the glory they shared before the world existed. That establishes a relationship and pre-existence. For the stronger claim of divinity, turn to the opening of John, where the Word is with God and described as God, and to Thomas’s confession addressed to Jesus. The Nicene reading holds those statements together by distinguishing who the Son is from what divine nature he shares.',
 views:'Catholics and confessional Trinitarian Protestants affirm one divine nature in three persons. Jehovah’s Witnesses read John 17:3 as excluding the Son from being Almighty God.',
 limit:'Pre-existence alone cannot settle divinity. Someone could believe a creature existed before the world.',
 ask:'If Jesus is God, was he praying to himself?',
 reply:'A prayer addressed to the Father is exactly what a real distinction between Father and Son allows. The Catholic claim is that they share the divine nature while remaining personally distinct.',
 refs:[verse('John 17:1–5','john/17','The Son addresses his Father and speaks of their shared glory before creation.'),verse('John 1:1–3, 14','john/1','John introduces the Word in relation to God and to creation, then describes the Incarnation.'),verse('John 20:27–29','john/20','Pay attention to whom Thomas addresses and how Jesus replies.'),source('CCC 253–255',trinity,'One divine nature and real distinction between the persons.'),source('Westminster Confession 2.3',wcf,'A confessional Reformed account of the Trinity.'),source('Watchtower · John 17:3','https://wol.jw.org/en/wol/pc/r1/lp-e/1101989280/291/0','Read the Jehovah’s Witness argument about the Father and the Son directly.')],
 quiz:[
 ['What can John 17:5 contribute without settling the whole debate?','The Son speaks of glory shared with the Father before creation.','The verse alone defines the complete Nicene doctrine.','The Son and Father are two names for one person.','Shared glory before the world existed supports pre-existence. Read John 1:1–3 and 20:28 for the further question of divinity.'],
 ['Which question best tests the opposing interpretation?','How does your reading account for Thomas addressing Jesus in John 20:28?','Does the Father send himself when he sends the Son?','Why would a divine Son ever address a person distinct from himself?','Catholics affirm the personal distinction. The challenge is to interpret the full range of John’s language.']]
},
{
 id:'grace',tag:'Salvation',group:'Christian dialogue',icon:'sprout',keywords:'faith works saved salvation grace alone sola fide justification merit james 2:24 ephesians 2:8 protestant',
 title:'Do Catholics believe we earn salvation?',
 objection:'If salvation is a gift and Paul excludes boasting, how can good works have any place in justification?',
 hinge:'Are we discussing the origin of grace or what grace enables?',
 brief:'No one can earn the grace that first justifies us. Paul excludes boasting in Ephesians 2:8–9, then says in verse 10 that God created us in Christ for good works. James asks what kind of faith leaves a hungry neighbour unfed. That is where the real discussion begins.',
 sharp:'Ephesians 2 has a verse 10. Paul rules out boasting and then gives good works a purpose. Can we let him finish the paragraph?',
 long:'Start with agreement about God’s initiative. Catholic teaching says that no one merits initial justification. The same grace makes a genuine human response possible. Read James’s example of a neighbour without food or clothes before arguing about the words faith and works. The confessional Reformed position also expects living faith to bear fruit. The sharper disagreement is how faith, renewal and grace-enabled cooperation relate to justification.',
 views:'Catholics affirm grace-enabled cooperation. The Westminster Confession describes faith as the sole instrument of justification while explicitly expecting living faith to act in love.',
 limit:'Do not accuse a Protestant of thinking bare assent saves without first asking what they mean by faith alone.',
 ask:'Doesn’t the Catechism actually use the word merit?',
 reply:'Yes. CCC 2008–2010 gives God’s grace priority and locates Christian merit within his gift of adoption. The same passage rules out earning the initial grace of conversion.',
 refs:[verse('Ephesians 2:8–10','ephesians/2','Read the gift, exclusion of boasting and purpose of good works as one argument.'),verse('James 2:14–26','james/2','The example of a hungry neighbour tests a claim to faith that produces no action.'),source('CCC 1996–2001',ccc+'part_three/section_one/chapter_three/article_2/ii_grace.html','God initiates the gift of grace and prepares the human response.'),source('CCC 2006–2011',ccc+'part_three/section_one/chapter_three/article_2/iii_merit.html','Distinguishes initial grace from the works made possible by grace.'),source('Westminster Confession 11.1–2',wcf,'The Reformed distinction between the instrument of justification and the fruits of faith.')],
 quiz:[
 ['Which claim would CCC 2010 rule out?','A person’s prior good conduct earns the first grace of conversion.','Grace enables a person to respond freely.','God may reward works done in charity through grace.','CCC 2010 denies merit for initial justification and distinguishes it from actions moved by grace.'],
 ['What is a fair account of Westminster 11.2?','Faith alone is the instrument, and living faith acts through love.','Mental assent alone justifies even when faith remains dead.','Charity is a second instrument alongside faith for justification.','The confession distinguishes the instrument of justification from the qualities that accompany living faith.']]
},
{
 id:'saints',tag:'The Saints',group:'Christian dialogue',icon:'star',keywords:'pray prayer praying to mary saints dead worship one mediator intercession 1 timothy 2:5 god idol',
 title:'Why ask saints to pray if Christ is the one mediator?',
 objection:'If Christ alone reconciles us to God, what warrant is there for addressing anyone in heaven besides God?',
 hinge:'Does praying for someone amount to redeeming them?',
 brief:'The same chapter that names Christ as the one mediator begins by asking Christians to intercede for one another. So intercession can coexist with Christ’s unique mediation. The next question is whether those in heaven still pray with us.',
 sharp:'If asking someone to pray competes with Jesus, Paul has a problem between verse 1 and verse 5. The harder question is whether Christians in heaven still intercede.',
 long:'Read 1 Timothy 2 through verse 6. Paul asks for prayers for others and grounds Christ’s unique mediation in his self-giving ransom. No saint supplies a second ransom. Revelation pictures heavenly elders with the prayers of the holy ones. That image fits a wider theology of communion. The Catholic practice of requesting saints’ prayers draws on that wider teaching and tradition.',
 views:'The Catholic Church encourages asking saints for intercession. Westminster 21 reserves religious worship and prayer to God. Both traditions recognise Christ as the unique mediator.',
 limit:'Revelation 5:8 does not record a Christian on earth addressing a named saint. Acknowledge that gap when discussing the text.',
 ask:'Where does Paul tell me to ask a saint in heaven?',
 reply:'That passage addresses intercession in general. For the heavenly dimension, consider Revelation 5:8 and the Church’s teaching on communion in CCC 956 and 2683. Ask whether your conversation partner accepts tradition as evidence.',
 refs:[verse('1 Timothy 2:1–6','1timothy/2','The same passage speaks of intercession and the unique ransom of Christ.'),verse('Revelation 5:8','revelation/5','The elders hold bowls representing prayers in a heavenly scene.'),source('CCC 956',ccc+'part_one/section_two/chapter_three/article_9/paragraph_5_the_communion_of_saints.html','The Church describes the continuing intercession of the saints.'),source('CCC 2683',ccc+'part_four/section_one/chapter_two/article_3/guides_for_prayer.html','Catholic teaching explicitly encourages the faithful to ask saints to pray.'),source('Westminster Confession 21.2–3',wcf,'A confessional Reformed statement on the proper recipient of prayer.')],
 quiz:[
 ['What does 1 Timothy 2 establish directly?','Intercession for others is compatible with Christ’s unique mediation.','Paul explicitly commands invoking departed believers.','Only intercession made by ordained pastors is compatible with Christ’s mediation.','Verses 1 and 5–6 place intercessory prayer alongside Christ’s unique mediation.'],
 ['Which qualification should accompany Revelation 5:8?','Heavenly figures hold prayers, but the scene records no direct invocation from earth.','Each bowl represents a prayer addressed directly to one of the elders.','The bowls prove that saints independently hear every thought.','The scene supports a heavenly dimension of prayer. A full case for invocation needs more than that image.']]
},
{
 id:'firstborn',tag:'Arianism',group:'Historical heresy',icon:'crown',keywords:'arian arius firstborn first creation created son colossians 1:15 jesus jehovah witnesses begotten nicaea',
 title:'Does “firstborn” mean Jesus was created?',
 objection:'Colossians 1:15 calls Jesus firstborn of all creation. Surely that places him inside the class of created beings.',
 hinge:'Must the title describe the first thing made, or can it indicate supremacy?',
 brief:'Keep reading. Paul explains the title by saying that all things were created through Christ and for him. Verse 18 highlights his pre-eminence. If the Son is himself created, how do you explain the scope of “all things” in verses 16–17?',
 sharp:'Paul gives the explanation in the next verse. Why stop at “firstborn” when he is about to tell us who made everything?',
 long:'A child’s birth order is one sense of firstborn. The question is which sense best fits this hymn. Paul names visible and invisible creation, includes the heavenly powers, speaks of Christ before all things and describes their continuing dependence on him. John 1:3 pushes the question further by attributing everything that came to be to the Word. The Nicene distinction between eternal begetting and creation gives a coherent account of both passages.',
 views:'The Council of Nicaea rejected the Arian claim that the Son is a creature. Jehovah’s Witnesses today also describe the Word as created. That single overlap does not make the two movements identical.',
 limit:'The word firstborn by itself cannot resolve the debate. Address the whole passage and the alternative reading of its scope.',
 ask:'Could “all things” mean all the other things?',
 reply:'That proposal assumes the exception under debate. Ask what in the hymn itself puts the Son on the created side, then compare the comprehensive language of John 1:3.',
 refs:[verse('Colossians 1:15–18','colossians/1','Examine how the title relates to creation, priority and pre-eminence.'),verse('John 1:1–3','john/1','Compare the Word with everything that came to be.'),source('CCC 241–242',trinity,'The Church distinguishes the Son’s eternal generation from the making of creatures.'),source('International Theological Commission · Nicaea',nicaea,'Historical and theological context for the council’s rejection of Arianism.'),source('Jehovah’s Witnesses · John 1 study notes','https://www.jw.org/en/library/bible/study-bible/books/john/1/','The notes present the Word as the first creation of God.')],
 quiz:[
 ['Which feature of Colossians most directly tests the proposed reading?','The explanation about all created things in verses 16–17.','The assumption that firstborn always implies a beginning.','The idea that every title must describe Christ’s human birth.','Paul’s explanation provides the immediate context for the title.'],
 ['What distinction does the Nicene response depend on?','Being eternally begotten differs from being made.','Being made before time is the same as being uncreated.','Being the Son requires a later beginning than the Father.','CCC 242 places the Son on the divine side of the distinction between Creator and creature.']]
},
{
 id:'cross',tag:'The Crucifixion', group:'Interfaith dialogue',icon:'cross',keywords:'islam muslim quran 4:157 4:158 crucifixion crucified jesus killed death cross substitute appearance pilate tacitus history',
 title:'Was Jesus really crucified?',
 objection:'The Qur’an denies that they killed or crucified Jesus. Why trust the Christian account of his death?',
 hinge:'Are we comparing historical testimony or deciding which revelation has authority?',
 brief:'Paul explicitly preaches Christ crucified and passes on a tradition of his death and burial. Tacitus, writing outside the Church, also reports an execution under Pilate. How should we weigh those witnesses alongside the reading you give Qur’an 4:157?',
 sharp:'Before we debate whose Scripture settles it, what do you make of Paul preaching a crucified Christ and a Roman historian reporting his execution?',
 long:'Ask what your conversation partner understands the Qur’anic denial to mean. Compare Paul’s proclamation in 1 Corinthians 1 with the tradition he says he received in chapter 15. Then bring in Tacitus as a Roman author who reports an execution under Pilate. His report corroborates the execution, while Paul explicitly names crucifixion. If the objection rests on the authority of a revelation to correct historical testimony, address that premise separately.',
 views:'Catholics confess Christ’s real death. Qur’an 4:157–158 denies that they killed or crucified him and speaks of God raising him. Ask a Muslim interlocutor about their reading before attributing a specific replacement theory.',
 limit:'Tacitus was not an eyewitness to the execution. His account does not establish the Resurrection or identify his source for every detail.',
 ask:'What if someone else was made to look like Jesus?',
 reply:'Ask which source identifies the substitute and what evidence supports it. The verses under discussion name no substitute. A proposed explanation and a demonstrated event carry different weight.',
 refs:[source('Qur’an 4:157–158','https://quran.com/an-nisa/157-158?translations=95','Read the denial and the statement about God raising Jesus together.'),verse('1 Corinthians 1:22–24','1corinthians/1','Paul explicitly proclaims a crucified Christ.'),verse('1 Corinthians 15:3–8','1corinthians/15','Paul identifies the death and burial as part of a tradition he received.'),source('Tacitus · Annals 15.44','https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Tacitus/Annals/15B%2A.html#44','A Roman account reports the execution of Christus under Pilate. Read section 44.'),source('CCC 624–625',ccc+'part_one/section_two/chapter_two/article_4/paragraph_3_jesus_christ_was_buried.html','Catholic teaching on the reality of Christ’s death and burial.')],
 quiz:[
 ['Which source explicitly uses crucifixion language for Jesus?','Paul in 1 Corinthians 1:23.','Tacitus in his description of the penalty under Pilate.','Paul’s list of appearances in 1 Corinthians 15:5–8.','Paul names crucifixion. Tacitus reports the execution. The Qur’anic passage disputes the claim.'],
 ['What is a defensible use of Tacitus?','A Roman account of an execution under Pilate.','A record specifying the exact method of execution.','Proof that he checked surviving Judean court records.','Annals 15.44 reports an execution. The text does not supply an eyewitness claim or a chain back to a court file.']]
},
{
 id:'christmas',tag:'Christmas',group:'Biblical interpretation',icon:'pine',keywords:'celebrate christmas pagan tree jeremiah 10:5 heathen idol idol worship decoration december holiday jehovah hates christmas',
 title:'Does Jeremiah 10 forbid Christmas trees?',
 objection:'Jeremiah describes cutting wood and decorating it with silver and gold. Why isn’t a decorated Christmas tree the very practice he condemns?',
 hinge:'Is the object treated as a god, and what does the passage say it is supposed to do?',
 brief:'Jeremiah describes an idol people might fear even though it cannot speak, walk or act. Ask what the family expects its tree to do. Then separate the decoration from the question of praising God for Christ’s birth, as the shepherds do in Luke 2.',
 sharp:'Jeremiah says the thing cannot walk or speak. Who exactly was waiting for the Christmas tree to get up and preach the homily?',
 long:'Grant that the materials sound familiar. Read through verse 5 and ask why the prophet has to reassure the audience that the object cannot harm them. His target is a manufactured idol. A family could misuse any object, but a superficial similarity does not establish worship. Luke 2 gives a positive reason for praise over Christ’s birth. The Catholic celebration centres on the Incarnation. A historical question about one custom or date needs a separate investigation.',
 views:'Catholics celebrate the Nativity. Jehovah’s Witnesses reject Christmas on several grounds. The specific Jeremiah argument here is a practice objection and should not be attributed to every person who declines the holiday.',
 limit:'Luke 2 records praise at Christ’s birth. It gives no instruction to decorate a tree or celebrate on 25 December.',
 ask:'What if a similar custom was used in pagan worship?',
 reply:'Show what the earlier rite meant and whether that meaning survives in this use. Giving flowers to your wife does not turn the bouquet into a tribute to an ex who once received flowers. The analogy tests the inference, not the history.',
 refs:[verse('Jeremiah 10:1–10','jeremiah/10','The prophet contrasts powerless manufactured objects with the living God.'),verse('Luke 2:8–20','luke/2','The angels and shepherds praise God at the birth of Jesus.'),source('Compendium 103 · CCC 525–530','https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html','The Catholic account of the Nativity centres on the birth of Christ.'),source('Jehovah’s Witnesses · Christmas','https://www.jw.org/en/jehovahs-witnesses/faq/why-not-celebrate-christmas/','The community’s own reasons for declining the holiday.')],
 quiz:[
 ['Which detail is most relevant for identifying the object in Jeremiah?','The prophet reassures people that the object cannot harm them.','Wood is cut and decorated with metal.','The object is fastened in place so it cannot move.','Jeremiah 10:5 addresses fear of a powerless object. Shared materials alone cannot identify a religious act.'],
 ['What does Luke 2 directly support?','Praising God for the birth of Christ.','A command to keep an annual feast on a specific date.','The adoption of the shepherds’ actions as a required yearly rite.','Luke recounts praise. Questions about dates and later customs require other evidence.']]
},
{
 id:'nicaea',tag:'Church History',group:'Historical criticism',icon:'columns',keywords:'council nicaea nicea jesus god invented constantine deity vote 325 early church sceptic atheist divinity history',
 title:'Did Nicaea invent the divinity of Jesus?',
 objection:'If bishops had to settle the question in 325, why assume Christians believed in a divine Christ before the council?',
 hinge:'Does the date of a formal definition tell us when the belief first appeared?',
 brief:'Read Ignatius of Antioch’s letter to the Ephesians, chapter 18. He refers to Jesus as God long before the bishops met at Nicaea in 325. That leaves a serious question about how the council defined the belief, but it rules out the claim that nobody held it beforehand.',
 sharp:'If Nicaea invented Christ’s divinity in 325, someone forgot to tell Ignatius of Antioch to wait for the vote.',
 long:'Separate two claims. A council can adopt precise terminology in response to a controversy. That differs from being the first community to call Jesus divine. Thomas addresses Jesus as God in John 20. Ignatius then supplies a Christian witness outside the New Testament, writing well before Nicaea. The council’s dispute concerned how the Son relates to the Father and whether he is a creature. Earlier testimony answers the invention claim without making every earlier author use later technical terms.',
 views:'The Catholic Church and confessional Trinitarian Protestants affirm the Son’s divinity. The historical objection is a claim to investigate, not a belief to attribute to all secular historians.',
 limit:'One early witness refutes a claim that nobody believed it. It cannot establish that every early Christian agreed on every detail.',
 ask:'Did Ignatius use the council’s exact technical formula?',
 reply:'The earlier evidence is being used to date belief in Christ’s divinity. The later terminology is a separate question. Ask which of those two claims your interlocutor is challenging.',
 refs:[verse('John 20:27–29','john/20','Thomas addresses Jesus in divine terms.'),source('Ignatius · To the Ephesians 18','https://www.newadvent.org/fathers/0104.htm','Read the reference to Jesus as God in chapter 18 of this early Christian letter.'),source('Benedict XVI · Ignatius of Antioch','https://www.vatican.va/content/benedict-xvi/en/audiences/2007/documents/hf_ben-xvi_aud_20070314.html','Background on Ignatius, his time and his letters.'),source('CCC 241–242',trinity,'The relation of earlier Christian confession to the Nicene definition.'),source('International Theological Commission · Nicaea',nicaea,'Historical background to the 325 council and its vocabulary.'),source('Westminster Confession 2.3',wcf,'A Reformed affirmation of the Son’s divine nature.')],
 quiz:[
 ['What evidence most directly challenges a claim of invention in 325?','A securely earlier Christian author calling Jesus God.','A later council reaffirming the Nicene Creed.','A later historian reporting that the vote was nearly unanimous.','Ignatius gives a pre-conciliar example, which is enough against the universal claim.'],
 ['What conclusion still requires additional evidence?','Every earlier Christian used exactly the same technical language.','Divine language for Christ existed before Nicaea.','An earlier belief can receive a later definition.','An example proves existence. Universal agreement needs a much broader argument.']]
}];
