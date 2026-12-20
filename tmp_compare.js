const { comparePapersWithAI } = require('./backend/utils/ai.js');
(async () => {
  const docs = [
    {_id:'1', title:'Paper A', originalFilename:'A.pdf', insights:{summary:'A summary', methodology:'Method A', keyFindings:['A result'], limitations:'Limit A', researchGap:'Gap A', futureScope:'future A', conclusion:'Conclusion A', keywords:['AI'], entities:{technologies:['Transformer']}}},
    {_id:'2', title:'Paper B', originalFilename:'B.pdf', insights:{summary:'B summary', methodology:'Method B', keyFindings:['B result'], limitations:'Limit B', researchGap:'Gap B', futureScope:'future B', conclusion:'Conclusion B', keywords:['ML'], entities:{technologies:['CNN']}}}
  ];
  const res = await comparePapersWithAI(docs);
  console.log(JSON.stringify(res, null, 2));
})();
