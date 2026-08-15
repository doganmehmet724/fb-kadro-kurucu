import axios from 'axios';
import { parseTransfermarktScheduleHtml } from '../services/transfermarktParser.js';

async function testParsedSchedule() {
  const res = await axios.get('https://www.transfermarkt.com.tr/fenerbahce-sk/spielplan/verein/36', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0 Safari/537.36'
    }
  });

  const parsed = parseTransfermarktScheduleHtml(res.data);

  console.log('====================================================');
  console.log('⚽ NEXT FIXTURE PARSED RESULT:');
  console.log('====================================================');
  console.log(JSON.stringify(parsed.nextFixture, null, 2));
}

testParsedSchedule();
