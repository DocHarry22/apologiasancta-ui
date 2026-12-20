'use strict';
// These are original study drafts. The same captions are used by the offline renderer and transcript.
const shortFilms=[
 {id:'peter',title:'Did Peter lose the keys?',topic:'peter',chapters:[
  ['The objection','Rock or stumbling block?','Jesus calls Peter the rock, then rebukes him as Satan. Did Peter just lose his job?','Matthew 16:18–23'],
  ['Read the promise','Who gets the keys?','Peter has just confessed Jesus as the Messiah. Jesus gives Peter a role and promises him the keys.','Matthew 16:16–19'],
  ['Read the rebuke','What did Peter get wrong?','Peter tries to steer Jesus away from the Cross. Jesus corrects him. Which verse takes the keys back?','Matthew 16:21–23'],
  ['After Easter','Peter still has a task.','Even after Peter denies Jesus, the risen Christ entrusts his flock to Peter.','John 18:25–27  /  21:15–17'],
  ['The Catholic reply','A failure can be forgiven.','Catholics see a continuing office here. Reformed Christians dispute papal headship. Succession needs its own argument.','CCC 881  /  Westminster 25.6']
 ]},
 {id:'grace',title:'Can good works buy heaven?',topic:'grace',chapters:[
  ['The objection','Can we earn salvation?','Paul says we are saved by grace through faith. So why do Catholics keep talking about good works?','Ephesians 2:8–10'],
  ['The gift','Who makes the first move?','God does. Catholic teaching rules out earning the grace of initial conversion. Nobody sends God an invoice.','CCC 1996  /  2010'],
  ['Finish the paragraph','Keep reading to verse 10.','Paul rules out boasting, then says that God made us in Christ for good works. What are those works for?','Ephesians 2:8–10'],
  ['A concrete test','Your neighbour is hungry.','If you have food and offer only kind words, what does that tell us about the faith you claim?','James 2:14–17'],
  ['The disagreement','Both expect love in action.','Reformed Christians call faith the sole instrument of justification. Catholics affirm cooperation made possible by grace.','Westminster 11.2  /  CCC 2008']
 ]}
];

shortFilms.push(
 {id:'john',title:'The only true God?',topic:'john',chapters:[
 ['The objection','Who is speaking?','In prayer Jesus calls the Father the only true God. Does that exclude Jesus from divinity?','John 17:1–3'],
 ['Follow the prayer','Before the world began','In the same prayer Jesus speaks of glory shared with the Father before creation. What kind of relationship is this?','John 17:5'],
 ['Read the opening','Distinct, yet divine','John opens with the Word in relationship with God. He also identifies the Word as God.','John 1:1–3'],
 ['Follow Thomas','Who hears the confession?','Thomas addresses the risen Jesus as his Lord and his God. Jesus responds by speaking of belief.','John 20:27–29'],
 ['Catholic reply','Person and nature','Catholics and Trinitarian Protestants distinguish the Father and Son within one God. Jehovah’s Witnesses reject that reading.','CCC 253–255  /  John 17:3']]},
 {id:'saints',title:'One mediator, many prayers?',topic:'saints',chapters:[
 ['The objection','Why ask the saints?','If Jesus alone mediates between humanity and God, why would a Christian ask anyone else to intercede?','1 Timothy 2:5'],
 ['Back up four verses','Paul asks for intercession.','Paul calls Christians to pray for others. Would doing so undermine the very claim he makes a few lines later?','1 Timothy 2:1–4'],
 ['Find the difference','Who paid the ransom?','Christ gives himself for all. Asking a friend to pray never makes that friend a second redeemer.','1 Timothy 2:5–6'],
 ['A fair challenge','What about heaven?','Revelation portrays heavenly elders presenting prayers. That image alone cannot settle how the saints hear requests.','Revelation 5:8'],
 ['Catholic reply','Communion in Christ','Catholics ask the saints to pray for them. The Westminster Confession rejects addressing prayers to saints.','CCC 956, 2683  /  Westminster 21']]},
 {id:'firstborn',title:'Was the Son created?',topic:'firstborn',chapters:[
 ['The objection','What does firstborn mean?','Paul calls the Son firstborn over creation. Does the title mean he was the first creature?','Colossians 1:15'],
 ['Look for a reason','Who created everything?','Read the next sentence. Paul grounds the title in the creation of all things through the Son and for him.','Colossians 1:16'],
 ['Test the scope','Even invisible powers?','Paul includes thrones, dominions and powers. He describes the Son as existing before all things.','Colossians 1:16–17'],
 ['A second witness','Where does John put him?','John says everything that came into being came through the Word. Where does that place the Word?','John 1:1–3'],
 ['Catholic reply','The Son is eternal.','Nicene Christians affirm the eternal Son. Arian teaching placed the Son among created beings.','CCC 241–242  /  Colossians 1:18']]},
 {id:'cross',title:'Was Jesus crucified?',topic:'cross',chapters:[
 ['The objection','Did the execution happen?','Many Muslims read the Qur’an as denying Jesus’ crucifixion. Christians place it at the centre of their faith.','Qur’an 4:157–158  /  CCC 624'],
 ['Separate the questions','History or revelation?','Ask which issue your friend wants to discuss. What happened in history? Which religious text should settle it?','1 Corinthians 1:22–24'],
 ['The Christian witness','Paul names the Cross.','Paul openly preaches a crucified Messiah, even while acknowledging how offensive that message sounds.','1 Corinthians 1:22–24'],
 ['Outside the Church','A Roman account','Tacitus reports that Christus suffered execution under Pontius Pilate. He writes later and gives no eyewitness account.','Tacitus  /  Annals 15.44'],
 ['Catholic reply','Keep the claims distinct.','The execution has historical testimony. The meaning of Jesus’ death and the Resurrection need their own arguments.','1 Corinthians 15:3–8  /  CCC 624–625']]},
 {id:'christmas',title:'Does Jeremiah ban Christmas trees?',topic:'christmas',chapters:[
 ['The objection','A tree, silver and gold','Jeremiah describes wood cut and decorated by human hands. Does that description settle the Christmas question?','Jeremiah 10:1–4'],
 ['Read the next line','Can your tree walk?','The object cannot speak or walk. Was anyone waiting for the Christmas tree to deliver the homily?','Jeremiah 10:5'],
 ['Find the target','What are people fearing?','Jeremiah contrasts a powerless object with the living God. Ask what power people attribute to the object.','Jeremiah 10:5–10'],
 ['The positive case','Whom are we praising?','Luke describes angels and shepherds praising God at Jesus’ birth. That helps explain the purpose of the celebration.','Luke 2:8–20'],
 ['Catholic reply','Worship belongs to God.','Catholics celebrate Christ’s birth. Jehovah’s Witnesses reject Christmas. Luke does not require anyone to decorate a tree.','CCC 525–530  /  Luke 2:20']]},
 {id:'nicaea',title:'Did a council make Jesus God?',topic:'nicaea',chapters:[
 ['The objection','A vote in 325?','If the divinity of Jesus began with Nicaea, what would we expect to find in earlier Christian writings?','Nicaea  /  AD 325'],
 ['Start with John','Listen to Thomas.','The risen Christ stands before Thomas. Thomas addresses Jesus as Lord and God. How does Jesus respond?','John 20:27–29'],
 ['Read an early letter','Ignatius missed the memo.','Ignatius of Antioch refers to Jesus as God long before the bishops at Nicaea gathered to vote.','Ignatius  /  Ephesians 18'],
 ['Name the dispute','What did the council define?','The council addressed the Son’s relation to the Father. Catholics confess the Son shares the same divine nature.','CCC 241–242'],
 ['Make a precise claim','Belief precedes definition.','Earlier testimony challenges the invention claim. It does not mean all early Christians agreed on every term.','John 20:28  /  CCC 242']]}
);

