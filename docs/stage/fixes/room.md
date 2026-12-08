# ROOM: the lead's first look (14:16 IST)

Your live checks passed on the stage deployment (C2, C3; LOG 14:10). One fix, in web/src/lib/tour.ts (your file):

1. The fixture turn (`mockTurn`) routes the story's stand-ins wrongly, so chapter 4 on fixtures lights Streetlights and Roads instead of Women safety and Traffic. Make the fixture route as live does for appendix A's stand-ins: the dark lane ("The lane behind Rajwada is dark at night, unsafe for girls.") to women_safety first, then streetlights (params.categories); the traffic line ("Rajwada ke paas bahut traffic jam hai, gaadiyan phansi hui hain.") to traffic. Also its place fallback is `placeById('bcc')`: for the story make it Rajwada (R22: no BCC on the presenter's path). Commit it alone.
