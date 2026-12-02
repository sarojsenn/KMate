import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Read .env file to get credentials
const envFile = fs.readFileSync('.env', 'utf-8');
const envVars = {};

envFile.split(/\r?\n/).forEach(line => {
  if (line && !line.startsWith('#')) {
    const parts = line.split('=');
    if (parts.length >= 2) {
      const key = parts[0].trim();
      const val = parts.slice(1).join('=').trim();
      envVars[key] = val;
    }
  }
});

const supabaseUrl = envVars['VITE_SUPABASE_URL'];
// Use secret key if available to bypass RLS, otherwise use anon key
const supabaseKey = envVars['SUPABASE_SECRET_KEY'] || envVars['VITE_SUPABASE_ANON_KEY'];

const supabase = createClient(supabaseUrl, supabaseKey);

const companiesList = [
  "JP Morgan Chase (Code for Good)", "AlgoUniveristy", "Plasmid Innovation", "BNY Mellon", 
  "Vivnovation", "Dell Technologies", "Cisco", "Trilogy Innovations", "Zscaler", "Accenture", 
  "4MM", "Marvell", "Responsible Al Foundation (RAIF)", "Fidelity International", "Assurant", 
  "Forma.ai", "Infosys (HackWithInfy)", "AiNions", "WABTEC", "LG", "LG Soft India", 
  "Compound Express", "CS", "TCS (Research & Innovation)", "Josh Software", "DES", 
  "HighRadius Technologies", "AntBox", "DBS Tech India", "Morgan Stanley", "Philips", 
  "Adobe", "Syngenta", "Cognizant", "Afford Medical Technologies", "Hyland", "Amazon", 
  "Kasparro (Agentic Commerce Hackathon)", "KPIT", "TCS (Priority NQT)", "Tata Digital", 
  "art Affle", "ContraVault Al", "SMS Magic", "Cognizant (Digital Nurture 5.0 Java FSE)", 
  "ADP", "EY", "EY India", "Lumber", "XPeri", "Mu Sigma", "YUTO Printing & Packaging (India)", 
  "Engati", "Lexmark International India (Xerox)", "Pibit.ai", "Springworks", "Tredence Analytics", 
  "Peoplebox.ai", "Optimus Information", "MarketsandMarkets (MnM)", "Kalvium", "Vodafone", 
  "Juspay Technologies", "KFin Technologies", "Recrivio", "BiteSpeed", "Osfin.ai", "PixelCompute", 
  "Infosys", "BCT Ventures", "Toa Software & Tottori Mecha System", "Zaptics Research", 
  "Zen Data Shastra", "GyanSys"
];

// Ensure unique names
const uniqueCompanies = [...new Set(companiesList)];

async function seed() {
  console.log('Seeding companies...');
  
  for (const companyName of uniqueCompanies) {
    try {
      // 1. Insert Company
      const { data: company, error: companyError } = await supabase
        .from('companies')
        .insert([{ 
          name: companyName,
          role: 'Software Engineer',
          package: 'Not Disclosed',
          hiring_status: 'Upcoming'
        }])
        .select()
        .single();
        
      if (companyError) {
        console.error(`Error inserting ${companyName}:`, companyError.message);
        continue;
      }
      
      console.log(`Inserted ${companyName} (ID: ${company.id})`);

      // 2. Insert dummy questions for major ones since grindmap doesn't have 90% of these Indian startups
      const questionsToInsert = [];
      
      if (companyName.toLowerCase().includes('amazon')) {
        questionsToInsert.push(
          { company_id: company.id, question_type: 'Coding', difficulty: 'Medium', topic: 'Arrays', question_text: 'Two Sum\nGiven an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.' },
          { company_id: company.id, question_type: 'Coding', difficulty: 'Hard', topic: 'Graphs', question_text: 'Word Ladder\nA transformation sequence from word beginWord to word endWord using a dictionary wordList is a sequence of words.' }
        );
      } else if (companyName.toLowerCase().includes('tcs') || companyName.toLowerCase().includes('infosys')) {
        questionsToInsert.push(
          { company_id: company.id, question_type: 'Coding', difficulty: 'Easy', topic: 'Strings', question_text: 'Reverse a string without using built-in methods.' },
          { company_id: company.id, question_type: 'Aptitude', difficulty: 'Medium', topic: 'Quants', question_text: 'A train running at the speed of 60 km/hr crosses a pole in 9 seconds. What is the length of the train?' }
        );
      } else if (companyName.toLowerCase().includes('jp morgan') || companyName.toLowerCase().includes('morgan stanley')) {
        questionsToInsert.push(
          { company_id: company.id, question_type: 'Coding', difficulty: 'Medium', topic: 'Dynamic Programming', question_text: 'Coin Change\nReturn the fewest number of coins that you need to make up that amount.' },
          { company_id: company.id, question_type: 'Core', difficulty: 'Medium', topic: 'OS', question_text: 'Explain Deadlock and the four necessary conditions for it to occur.' }
        );
      } else {
        // Generic question
        questionsToInsert.push(
          { company_id: company.id, question_type: 'Coding', difficulty: 'Medium', topic: 'Data Structures', question_text: `Standard coding round question for ${companyName}. Reverse a linked list.` }
        );
      }

      const { error: qError } = await supabase.from('company_questions').insert(questionsToInsert);
      if (qError) {
        console.error(`Error inserting questions for ${companyName}:`, qError.message);
      }

    } catch (e) {
      console.error(`Exception on ${companyName}:`, e);
    }
  }
  console.log('Seeding complete!');
}

seed();
