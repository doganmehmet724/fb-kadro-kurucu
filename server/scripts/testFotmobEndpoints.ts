import axios from 'axios';

async function testFotmobEndpoints() {
  console.log('🔍 TESTING FOTMOB & ESPN ENDPOINT PATTERNS...');

  const fotmobEndpoints = [
    'https://www.fotmob.com/api/teams?id=8695',
    'https://www.fotmob.com/api/teamData?id=8695',
    'https://www.fotmob.com/api/squadData?teamId=8695',
    'https://www.fotmob.com/api/teamsData?id=8695',
    'https://www.fotmob.com/api/tdata?id=8695'
  ];

  for (const url of fotmobEndpoints) {
    try {
      const res = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept': 'application/json',
        },
        validateStatus: () => true,
        timeout: 5000
      });
      console.log(`URL: ${url} -> Status: ${res.status}`);
      if (res.status === 200) {
        console.log(`   ✅ Success! Keys:`, Object.keys(res.data));
      }
    } catch (err: any) {
      console.log(`URL: ${url} -> Error: ${err.message}`);
    }
  }

  const espnEndpoints = [
    'https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/scoreboard',
    'https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/teams',
    'https://site.web.api.espn.com/apis/site/v2/sports/soccer/tur.1/teams/484/roster'
  ];

  console.log('\n🔍 TESTING ESPN ENDPOINTS...');
  for (const url of espnEndpoints) {
    try {
      const res = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        },
        validateStatus: () => true,
        timeout: 5000
      });
      console.log(`URL: ${url} -> Status: ${res.status}`);
      if (res.status === 200) {
        console.log(`   ✅ Success! Keys:`, Object.keys(res.data));
      }
    } catch (err: any) {
      console.log(`URL: ${url} -> Error: ${err.message}`);
    }
  }
}

testFotmobEndpoints();
