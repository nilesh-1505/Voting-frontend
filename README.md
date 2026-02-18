🔐 Secure Online Voting System
(Advanced Research-Oriented Architecture)

A cryptographically secure, time-locked, multi-role online voting platform designed to ensure:

🕵️ Voter anonymity

🧾 Vote integrity & verifiability

🔑 Strong multi-factor authentication

📜 Tamper-proof audit trail

⏳ 24-hour delayed result revelation using controlled decryption

🏗️ High-Level Architecture
Frontend (React)
        ↓
Spring Boot API Gateway
        ↓
Authentication & Cryptography Layer
        ↓
Encrypted Database (MySQL)
        ↓
Time-Locked Decryption Engine


Optional Enhancement

⛓️ Blockchain-based vote hash ledger for public verifiability

🔑 Multi-Factor Authentication (MFA)
Authentication Pipeline

Voter ID Scan

4-Digit Secure PIN

Biometric Simulation

Fingerprint template hash match

Iris pattern hash match

Security Design

PIN stored using BCrypt hashing

Biometric templates stored as SHA-256 hashes

JWT issued only after triple verification

Example JWT payload:

{
  "sub": "voterId",
  "role": "VOTER",
  "exp": "timestamp"
}

🔐 End-to-End Encryption Model
Layered Encryption (Research-Grade)

Layer 1 – Client-Side RSA Encryption

EncryptedVote1 = RSA(PublicKey_EC, CandidateID)


Layer 2 – Server-Side AES-256 Encryption

EncryptedVote2 = AES-256(EncryptedVote1, SessionKey)


Layer 3 – Database Encryption

MySQL column-level encryption

⏳ 24-Hour Time-Locked Decryption

Votes remain fully encrypted after casting

AES keys encrypted with Election Commission RSA public key

Private key secured using:

🔐 Secure vault or

🧩 Shamir’s Secret Sharing

After 24 Hours

Multi-party admin unlock

Sequential decryption

Result computation

🕵️ Blind Signature Protocol (Voter Anonymity)
Goal

Allow eligibility verification without revealing the actual vote.

Flow

Voter blinds vote → BlindedVote

EC signs blinded vote → SignedBlindedVote

Voter unblinds → SignedVote

Anonymous vote submission

Result

✔ EC verifies voter eligibility

✔ EC cannot link voter to vote

👥 Role-Based Dashboard
🗳️ Voter

Authenticate securely

Cast encrypted vote

View confirmation hash

🛡️ Admin (Election Commission)

Manage election lifecycle

Trigger time-lock release

View decrypted results

👁️ Observer

Access audit logs

Verify vote integrity

View blockchain ledger (optional)

📜 Audit Trail Logging
Field	Purpose
voter_hash	Anonymized identity
timestamp	Voting time
IP_hash	SHA-256 hashed IP
action	LOGIN / VOTE_CAST
vote_hash	Integrity proof

Properties

Write-only

Append-only

Tamper-evident via hash chaining

⛓️ Optional Blockchain Simulation Layer
Block Structure
Block {
    vote_hash,
    previous_block_hash,
    timestamp,
    merkle_root
}

Benefits

Tamper detection

Transparent auditability

Strong research publication value

Possible Implementations

Hyperledger Fabric (advanced)

Custom SHA-256 chained ledger (lightweight)

🛠️ Technology Stack
Layer	Technology	Purpose
UI	React	Secure component-based interface
Backend	Spring Boot	Enterprise-grade API & security
Auth	JWT + Spring Security	Role-based access control
Cryptography	Java AES / RSA	Strong encryption primitives
Database	MySQL	Structured encrypted storage
Optional	Blockchain Simulation	Public verifiability
🚀 Future Enhancements

Real biometric hardware integration

Hardware Security Module (HSM) for key storage

Zero-knowledge proof-based verification

National-scale distributed deployment
