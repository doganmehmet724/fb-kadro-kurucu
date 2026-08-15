import axios from 'axios';

async function findAllMatches() {
  const res = await axios.get('https://www.transfermarkt.com/fenerbahce/spielplan/verein/36', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    }
  });

  const html = res.data;
  const scheduleBoxIdx = html.indexOf('spielplan');
  console.log('Schedule Box Index:', scheduleBoxIdx);

  const teamLinkRegex = /<td class="hauptlink"[^>]*>\s*<a href="\/[^\/]+\/startseite\/verein\/(\d+)"[^>]*title="([^"]+)"/g;
  let match;
  while ((match = teamLinkRegex.exec(html)) !== null) {
    console.log(`Team link: ID=${match[1]}, Name="${match[2]}"`);
  }
}

findAllMatches();
