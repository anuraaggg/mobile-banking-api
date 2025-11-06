const express = require("express");
const app = express();
app.use(express.json());

// Mock in-memory database
let users = [
  { id: 1, username: "john", password: "1234", balance: 5000 },
  { id: 2, username: "alice", password: "5678", balance: 8000 }
];

/* -------------------- POST -------------------- */
// Login - POST
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (user) return res.json({ message: "Login successful", userId: user.id });
  res.status(401).json({ message: "Invalid credentials" });
});

// Create new account - POST
app.post("/accounts", (req, res) => {
  const { username, password, balance } = req.body;
  if (!username || !password) return res.status(400).json({ message: "Missing fields" });
  const newUser = { id: users.length + 1, username, password, balance: balance || 0 };
  users.push(newUser);
  res.status(201).json({ message: "Account created successfully", account: newUser });
});

/* -------------------- GET -------------------- */
// Get all accounts
app.get("/accounts", (req, res) => {
  res.json(users.map(u => ({ id: u.id, username: u.username, balance: u.balance })));
});

// Get account by ID
app.get("/accounts/:id", (req, res) => {
  const user = users.find(u => u.id == req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

/* -------------------- PUT -------------------- */
// Update balance - PUT
app.put("/accounts/:id", (req, res) => {
  const { balance } = req.body;
  const user = users.find(u => u.id == req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  if (balance === undefined) return res.status(400).json({ message: "Balance required" });
  user.balance = balance;
  res.json({ message: "Balance updated successfully", user });
});

/* -------------------- DELETE -------------------- */
// Delete account - DELETE
app.delete("/accounts/:id", (req, res) => {
  const userIndex = users.findIndex(u => u.id == req.params.id);
  if (userIndex === -1) return res.status(404).json({ message: "User not found" });
  const deleted = users.splice(userIndex, 1);
  res.json({ message: "Account deleted", deletedUser: deleted[0] });
});
// Dummy transaction data
let transactions = [];

/* -------------------- POST: TRANSFER -------------------- */
app.post("/transfer", (req, res) => {
  const { fromId, toId, amount } = req.body;
  const from = users.find(u => u.id == fromId);
  const to = users.find(u => u.id == toId);

  if (!from || !to) return res.status(404).json({ message: "Invalid account IDs" });
  if (from.balance < amount) return res.status(400).json({ message: "Insufficient balance" });

  // Perform transfer
  from.balance -= amount;
  to.balance += amount;

  const transaction = {
    id: transactions.length + 1,
    fromId,
    toId,
    amount,
    timestamp: new Date().toISOString()
  };
  transactions.push(transaction);

  res.json({ message: "Transfer successful", transaction });
});

/* -------------------- GET: ALL TRANSACTIONS -------------------- */
app.get("/transactions", (req, res) => {
  res.json(transactions);
});

/* -------------------- GET: TRANSACTION BY ID -------------------- */
app.get("/transactions/:id", (req, res) => {
  const txn = transactions.find(t => t.id == req.params.id);
  if (!txn) return res.status(404).json({ message: "Transaction not found" });
  res.json(txn);
});

/* -------------------- POST: LOGOUT -------------------- */
app.post("/logout", (req, res) => {
  res.json({ message: "User logged out successfully" });
});


/* -------------------- SERVER -------------------- */
app.listen(8080, () => console.log("✅ Mobile Banking API running on port 8080"));
