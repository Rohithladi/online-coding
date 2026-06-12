const fs = require('fs');
const path = require('path');
const { exec, spawn } = require('child_process');
const express = require('express');
const router = express.Router();
const Problem = require('../models/problem');
const Submission = require('../models/submission');  // Your Submission model
const User = require('../models/User');               // Import User model
const { authenticate } = require('../middleware/auth');


// In your backend route file (e.g. submissions.js or auth.js)

router.post('/', authenticate, async (req, res) => {
  console.log("Received /api/submit POST request");
  const { code, language, problemId } = req.body;
  console.log("Request body:", { language, problemId });

  try {
    const problem = await Problem.findById(problemId);
    if (!problem) return res.status(404).json({ output: "Problem not found" });
    console.log("Problem found:", problem.title);

    // Run ALL test cases (visible + hidden)
    const allTestCases = problem.testCases;
    if (allTestCases.length === 0) return res.status(400).json({ output: "No test cases found" });
    console.log(`Found ${allTestCases.length} test case(s)`);

    const tempDir = path.join(__dirname, '..', 'temp');
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

    const extMap = { java: 'java', python: 'py', cpp: 'cpp', c: 'c' };
    const fileExtension = extMap[language] || 'txt';
    const fileName = `Main.${fileExtension}`;
    const filePath = path.join(tempDir, fileName);

    fs.writeFileSync(filePath, code);

    // Run a single test case for Java with spawn
    function runJavaTestCase(testCase) {
          return new Promise((resolve) => {
            console.log(`Running Java test case with input:\n${testCase.input}`);
    
            const inputFilePath = path.join(tempDir, 'input.txt');
            fs.writeFileSync(inputFilePath, testCase.input.trim() + '\n');
    
            // Docker command for compile + run
            const dockerCommand = `docker run --rm \
          -v "${tempDir.replace(/\\/g, '/')}:/code" \
          -w /code \
          eclipse-temurin:11 \
          sh -c "javac Main.java && java Main < input.txt"`;
    
            exec(dockerCommand, { timeout: 20000 }, (err, stdout, stderr) => {
              if (err) {
                console.log("Docker Java error:", stderr || err.message);
              }
    
              const normalize = (str) =>
                str.trim().replace(/\s+/g, ' ').toUpperCase();
    
              const output = stdout ? normalize(stdout) : "";
              const expected = normalize(testCase.expectedOutput);
    
              const passed = !err && output === expected;
              console.log("RAW OUTPUT:", JSON.stringify(stdout));
              console.log("EXPECTED:", JSON.stringify(testCase.expectedOutput));
    
              resolve({
                input: testCase.input,
                expected,
                output,
                passed,
                error: err ? (stderr || err.message) : null,
              });
            });
          });
        }

    // Run test case for python, cpp, c using docker exec
    function runOtherLanguageTestCase(testCase) {
      return new Promise((resolve) => {
        const inputFilePath = path.join(tempDir, 'input.txt');
        fs.writeFileSync(inputFilePath, testCase.input.trim() + '\n');

        let command;

        if (language === 'python') {
          command = `docker run --rm -v "${tempDir.replace(/\\/g, '/') }:/code" -w /code python:3.11 sh -c "python3 Main.py < input.txt"`;
        } else if (language === 'cpp' || language === 'c') {
          command = `docker run --rm -v "${tempDir.replace(/\\/g, '/') }:/code" -w /code gcc:latest sh -c "g++ Main.${fileExtension} -o Main && ./Main < input.txt"`;
        } else {
          resolve({
            input: testCase.input,
            expected: testCase.expectedOutput,
            output: "",
            passed: false,
            error: "Unsupported language",
          });
          return;
        }

        exec(command, { timeout: 60000 }, (err, stdout, stderr) => {
          const output = stdout ? stdout.trim() : "";
          const expected = testCase.expectedOutput.trim();
          const passed = !err && (output === expected);

          resolve({
            input: testCase.input,
            expected,
            output,
            passed,
            error: err ? stderr || err.message : null,
          });
        });
      });
    }

    // Run all test cases sequentially (visible + hidden)
    const results = [];
    for (const tc of allTestCases) {
      let result;
      if (language === 'java') {
        result = await runJavaTestCase(tc);
      } else {
        result = await runOtherLanguageTestCase(tc);
      }
      results.push(result);
    }

    // Cleanup temp files
    try { fs.unlinkSync(filePath); } catch {}
    try { fs.unlinkSync(path.join(tempDir, 'input.txt')); } catch {}

    const passedAll = results.every(r => r.passed);

    // Save submission and update user if all test cases passed
    if (passedAll) {
      try {
        await Submission.create({
          userId: req.user._id,
          problemId,
          code,
          language,
          status: 'passed',
          submittedAt: new Date(),
        });
        console.log(`Saved successful submission for user ${req.user._id} and problem ${problemId}`);

        // Update user's solvedProblems array if not already solved
        await User.findByIdAndUpdate(req.user._id, {
          $addToSet: {
            solvedProblems: {
              problemId,
              code,
              language,
              submittedAt: new Date(),
            }
          }
        });
      } catch (dbError) {
        console.error('Error saving submission or updating user:', dbError);
      }
    }

    return res.json({
      passedAll,
      results,
      message: passedAll
        ? "🎉 All test cases passed!"
        : "❌ Some test cases failed.",
    });

  } catch (error) {
    console.log("Server error caught:", error);
    res.status(500).json({ output: "Server error", error: error.message });
  }
});

module.exports = router;
