import { MongoClient } from "mongodb";
import mysql from "mysql2/promise";

// ---------------------
//  CONFIG
// ---------------------
const MONGO_URL = "mongodb://localhost:27017";
const MYSQL_CONFIG = {
  host: "localhost",
  user: "root",
  password: "Nadiia29052006",
  database: "universitydb"
};

// ---------------------
//  HELPERS
// ---------------------
function now() {
  return performance.now();
}

function elapsed(t) {
  return (performance.now() - t).toFixed(3);
}

// ---------------------
//  TEST MONGODB
// ---------------------
async function testMongo() {
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  const db = client.db("speedtest");
  const col = db.collection("submissions");
  await col.deleteMany({});

  // generate data
  const docs = [];
  for (let i = 0; i < 1000; i++) {
    docs.push({
      submissionId: i,
      studentId: 1,
      assignmentId: 1,
      plagiarismScore: i % 10,
      steps: [
        { stepOrder: 1, stepType: "upload" },
        { stepOrder: 2, stepType: "plagiarism_check" },
        { stepOrder: 3, stepType: "auto_tests" }
      ],
      comments: ["ok", "fix", "nice"],
      files: [{ fileName: "lab.pdf", size: 20000 }]
    });
  }

  console.log("\n--- MongoDB TEST ---");

  // Insert
  let t = now();
  await col.insertMany(docs);
  console.log("Insert:", elapsed(t), "ms");

  // Read
  t = now();
  await col.find({}).toArray();
  console.log("Read:", elapsed(t), "ms");

  // Update
  t = now();
  await col.updateMany({}, { $set: { plagiarismScore: 5 } });
  console.log("Update:", elapsed(t), "ms");

  // Delete
  t = now();
  await col.deleteMany({});
  console.log("Delete:", elapsed(t), "ms");

  await client.close();
}

// ---------------------
//  TEST MYSQL
// ---------------------
async function testMySQL() {
  const conn = await mysql.createConnection(MYSQL_CONFIG);

  await conn.execute("DROP TABLE IF EXISTS submission_test");
  await conn.execute(`
    CREATE TABLE submission_test (
      SubmissionId INT PRIMARY KEY,
      PlagiarismScore INT
    );
  `);

  console.log("\n--- MySQL TEST ---");

  // Insert
  let t = now();
  for (let i = 0; i < 1000; i++) {
    await conn.execute(
      "INSERT INTO submission_test (SubmissionId, PlagiarismScore) VALUES (?, ?)",
      [i, i % 10]
    );
  }
  console.log("Insert:", elapsed(t), "ms");

  // Read
  t = now();
  await conn.execute("SELECT * FROM submission_test");
  console.log("Read:", elapsed(t), "ms");

  // Update
  t = now();
  await conn.execute("UPDATE submission_test SET PlagiarismScore = 5");
  console.log("Update:", elapsed(t), "ms");

  // Delete
  t = now();
  await conn.execute("DELETE FROM submission_test");
  console.log("Delete:", elapsed(t), "ms");

  await conn.end();
}

// ---------------------
//  RUN BOTH TESTS
// ---------------------
(async () => {
  await testMongo();
  await testMySQL();
})();
