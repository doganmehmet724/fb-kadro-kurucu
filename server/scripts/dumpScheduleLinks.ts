import axios from 'axios';

async function dumpScheduleLinks() {
  const res = await axios.get('https://www.transfermarkt.com/fenerbahce/spielplan/verein/36', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    }
  });

  const html = res.data;

  // Search for all <a> tags with title attribute in the main table
  const linkRegex = /<a href="([^"]+)"[^>]*title="([^"]+)"/g;
  let match;
  const links: { href: string; title: string }[] = [];

  while ((match = linkRegex.exec(html)) !== null) {
    const href = match[1];
    const title = match[2];
    if (href.includes('verein') || href.includes('spielbericht') || href.includes('wettbewerb')) {
      links.push({ href, title });
    }
  }

  console.log(`Found ${links.length} relevant schedule links:`);
  links.slice(0, 35).forEach((l, i) => {
    console.log(`${i + 1}. Title: "${l.title}" | Href: ${l.href}`);
  });
}

dumpScheduleLinks();
