
const languagesmap={
    cpp:54,
    python:92,
    javascript:93,
    java:91,}

let code = `function callme() {
    console.log("inside call me");
    callme();
    callme();
}`;
const options = {
  method: 'POST',
  url: 'https://judge0-ce.p.rapidapi.com/submissions',
  params: {
    base64_encoded: 'true',
    wait: 'false',
    fields: '*'
  },
  headers: {
    'x-rapidapi-key': 'f9f7296f44mshce56a9a18cdea0dp132da4jsnaafde47184af',
    'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
    'Content-Type': 'application/json'
  },
  //base64encoded data convert
  data: {
    language_id: languagesmap.java,
    source_code: btoa(code),
    stdin: 'SnVkZ2Uw'
  }
};

async function callapi(){
try {
	const response = await axios.request(options);
	console.log(response.data.tokenId);
  let statuscode=2;
  while(statuscode==2||statuscode==1){
  await getsubmissions(response.data.tokenId)
  }
} catch (error) {
	console.error(error);
}
}
callapi();

async function getsubmissions(tokenid){
    const options = {
  method: 'GET',
  url: `https://judge0-ce.p.rapidapi.com/submissions/${tokenid}`,
  params: {
    base64_encoded: 'true',
    fields: '*'
  },
  headers: {
    'x-rapidapi-key': 'f9f7296f44mshce56a9a18cdea0dp132da4jsnaafde47184af',
    'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
    'Content-Type': 'application/json'
  }
};

try {
	const response = await axios.request(options);
	console.log(response.data);
  return response.data.status_id;
} catch (error) {
	console.error(error);
}
}

let str="rishu"
let a=btoa(str);
console.log(str,a)