// Full Star analysis cases. Author: Estela Katchen.
// For each Star point: the issue in one line, and words that show the player spotted it.
// kpi: [label, aliases, best (1/0)]
window.LPO_STAR_TERMS={
strategy:'strategy|vision|leadership|what businesses|how we compete|compete|competitive advantage|mission|goal|goals',
structure:'structure|functional|divisional|matrix|centralized|decentralized|centralization|decentralization|steep|flat|hierarchy|mechanistic|organic|formal|informal',
people:'hrm|hr|job characteristics|recruitment|selection|hiring|training|development|performance appraisal|appraisal|feedback|coaching|onboarding',
rewards:'reward|rewards|intrinsic|extrinsic|amount|base|variable|bonus|individual|group based|team based|org based|recognition',
info:'authority|empowerment|empowered|performance data|data|subjective|objective|reliability|timeliness|timely|accessibility|access|cost|decision making|decision rights',
culture:'culture|core values|values|norms'
};
window.LPO_STAR_POINTS=[['strategy','Vision / Leadership / Strategy'],['structure','Structure'],['people','People / HRM'],['rewards','Rewards'],['info','Info & Decision Making'],['culture','Culture / Core Values']];
window.LPO_STAR_CASES=[
{id:'sa1',title:'Your Extravaganza Company',q:'Your 20-person Company has one day to deliver. There’s no agreed theme yet, nobody has a role, three group chats are making separate decisions, everyone gets the same grade, and two cliques have formed.',
pts:{
strategy:['No agreed theme or goal, so no shared direction','theme|no goal|direction|no vision|no plan|no strategy|unclear goal|shared goal'],
structure:['No roles, so everyone does everything or nothing','roles|no roles|no structure|role clarity|who does what|unclear roles|sub teams|subteams'],
people:['Nobody is assigned by skill','skills|assign|assigned|skill|strengths|matching people'],
rewards:['Same grade for all invites free-riding','same grade|free riding|free rider|freeriding|social loafing|group grade|peer evaluation|loafing'],
info:['Three chats deciding separately; no one knows who decides','chats|group chats|who decides|decision rights|authority|information|communication|one channel|three chats'],
culture:['Cliques, no shared norms','cliques|norms|no norms|silos|us vs them|divided|team charter']},
kpi:[['Peer evaluation scores','peer evaluation|peer eval|peer scores|peer review',1],['Deliverables on time','on time|deadlines|milestones|deliverables',1],['Contribution / participation','participation|contribution|attendance|tasks completed',1]]},
{id:'sa2',title:'Fast-growing café chain',q:'A café chain known for being “people-first” plans to double its locations this year. The founder still approves every decision, new staff start work with no training, managers are paid only on sales, sales reports arrive monthly, and long-time staff say they’re burning out.',
pts:{
strategy:['Doubling fast puts growth ahead of the people-first promise','growth|double|doubling|expansion|grow|people first|pace|too fast'],
structure:['Founder approves everything: too centralized for a growing chain','founder|centralized|centralization|approves|bottleneck|regional|decentralize'],
people:['No training for new hires','training|onboarding|new staff|new hires|untrained'],
rewards:['Managers paid only on sales ignores people-first values','sales|paid on sales|only sales|bonus|commission|incentive'],
info:['Monthly reports are too slow to manage new stores','monthly|slow|timeliness|reports|data|late|real time'],
culture:['People-first culture is eroding through burnout','burnout|burning out|people first|eroding|slipping|overwork|morale']},
kpi:[['Staff turnover / retention','turnover|retention|quit|attrition',1],['Engagement or burnout survey','engagement|survey|burnout|pulse|morale',1],['Customer satisfaction','customer satisfaction|nps|reviews|customer',1],['Sales per location','sales|revenue',0]]},
{id:'sa3',title:'Consulting firm',q:'A consulting firm wants to win by selling integrated, cross-practice solutions. Its practice groups work in separate silos, it hires lone-wolf stars, appraisals count only individual billable hours, bonuses are individual, and client info sits in each partner’s inbox.',
pts:{
strategy:['Strategy needs cross-practice teamwork','integrated|cross practice|cross-practice|integrated solutions|teamwork across'],
structure:['Siloed practice groups block integration','silo|silos|siloed|practice groups|matrix|separate groups'],
people:['Hiring lone wolves; appraisals on individual billables','lone wolf|lone wolves|stars|billable|billables|individual appraisal'],
rewards:['Individual bonuses discourage collaboration','individual bonus|individual|bonuses|team based|group based|billable'],
info:['Client info stuck in inboxes, not shared','inbox|inboxes|client info|shared|crm|database|access|accessibility'],
culture:['Says collaboration, acts competitive','competitive|say vs do|says collaboration|lone wolf|individualistic|hypocrisy']},
kpi:[['Cross-practice projects or revenue','cross practice|cross-practice|joint projects|integrated revenue|cross selling',1],['Client satisfaction / repeat business','client satisfaction|repeat|retention|nps',1],['Collaboration in 360 reviews','360|peer review|collaboration score',1],['Revenue','revenue|sales',0]]},
{id:'sa4',title:'Remote tech startup',q:'A startup competes on shipping new features fast. It calls itself flat, but the two founders sign off on every change. They hire friends without interviews, offer no training, give equity only to founders, decide things in private messages, and the team is exhausted from “move fast” crunches.',
pts:{
strategy:['Competes on speed','speed|fast|ship|shipping|new features|quickly'],
structure:['“Flat” on paper but centralized in practice','flat|centralized|sign off|founders|bottleneck|decentralize|hierarchy'],
people:['Hiring friends with no interviews or training','friends|interviews|no interviews|no training|hiring friends'],
rewards:['Equity only for founders','equity|founders only|stock|ownership|rewards'],
info:['Decisions in private messages, not documented','private messages|dms|dm|documented|transparency|decisions|access|accessibility'],
culture:['“Move fast” norm causing exhaustion','exhausted|exhaustion|burnout|crunch|move fast|work life']},
kpi:[['Feature delivery time','delivery time|cycle time|time to ship|release|lead time',1],['Turnover / retention','turnover|retention|attrition',1],['Engagement or burnout survey','engagement|burnout|survey|pulse',1]]},
{id:'sa5',title:'Retail chain',q:'A retail chain wants to compete on great customer service. Store staff need a manager’s approval to fix any problem, part-timers get one hour of training, pay is based on transactions per hour, head office reviews quarterly data, and staff are afraid to bend rules for customers.',
pts:{
strategy:['Competes on customer service','customer service|service|great service'],
structure:['Steep hierarchy: approval needed for everything','approval|steep|hierarchy|centralized|manager approval|flat|decentralize'],
people:['One hour of training is not enough for service','training|part time|part-timers|development|onboarding|coaching'],
rewards:['Paid on transactions per hour, not service','transactions|per hour|speed|volume|pay|incentive|reward'],
info:['Quarterly data is too slow; staff lack authority','quarterly|slow|timeliness|authority|empowerment|data'],
culture:['Fear of bending rules clashes with service','fear|afraid|bend rules|rules|blame|psychological safety']},
kpi:[['Customer satisfaction / NPS','customer satisfaction|nps|survey|reviews',1],['Complaints resolved on the spot','resolved|complaints|first contact|on the spot',1],['Repeat customers','repeat|returning|loyalty|retention',1],['Sales','sales|revenue',0]]}
];
