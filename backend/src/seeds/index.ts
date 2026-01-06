import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../models/User.model.js';
import { Playbook } from '../models/Playbook.model.js';
import { DocumentModel } from '../models/Document.model.js';
import { Video } from '../models/Video.model.js';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

async function seed() {
  try {
    console.log('🌱 Starting database seed...');

    // Connect to database
    await connectDatabase();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Playbook.deleteMany({});
    await DocumentModel.deleteMany({});
    await Video.deleteMany({});

    // Create users
    console.log('👥 Creating users...');
    const adminPassword = await bcrypt.hash('Admin123!', 10);
    const demoPassword = await bcrypt.hash('Demo123!', 10);

    const adminUser = await User.create({
      email: 'admin@eudia.com',
      passwordHash: adminPassword,
      name: 'Admin User',
      role: 'admin',
      organization: 'Eudia',
      preferences: {
        emailNotifications: true,
        theme: 'light'
      }
    });

    const demoUser = await User.create({
      email: 'demo@eudia.com',
      passwordHash: demoPassword,
      name: 'Demo User',
      role: 'user',
      organization: 'Eudia',
      preferences: {
        emailNotifications: true,
        theme: 'light'
      }
    });

    console.log('✅ Users created:');
    console.log('   - admin@eudia.com / Admin123!');
    console.log('   - demo@eudia.com / Demo123!');

    // Create Playbook V1 with FTC Green Guides rules
    console.log('📚 Creating playbooks...');
    const playbookV1 = await Playbook.create({
      name: 'FTC Green Guides & Environmental Claims',
      version: 'V1',
      description: 'Comprehensive playbook for reviewing environmental marketing claims and greenwashing compliance based on FTC Green Guides',
      isActive: true,
      createdBy: adminUser._id,
      rules: [
        {
          id: 'GW-001',
          category: 'Greenwashing',
          title: 'Unqualified General Environmental Claims',
          description: 'Prohibits vague, non-specific environmental benefit claims without clear qualifications',
          severity: 'critical',
          mustNotInclude: [
            'eco-friendly',
            'green',
            'environmentally safe',
            'sustainable',
            'natural'
          ],
          aiInstruction: 'Flag any unqualified broad environmental claims. These must be specific and substantiated. Check for terms like "eco-friendly", "green", "sustainable" without specific context or evidence.'
        },
        {
          id: 'GW-002',
          category: 'Environmental Claims',
          title: 'Carbon Offset Claims',
          description: 'Carbon neutral or offset claims must be clearly disclosed and substantiated',
          severity: 'high',
          mustInclude: ['disclosure', 'verification', 'third-party'],
          aiInstruction: 'Verify that carbon offset claims include: 1) Clear disclosure of what is offset, 2) Third-party verification, 3) Specific details about offset programs'
        },
        {
          id: 'GW-003',
          category: 'Substantiation',
          title: 'Recyclable Claims',
          description: 'Recyclable claims must be substantiated with availability of recycling facilities',
          severity: 'high',
          aiInstruction: 'Check that recyclable claims specify: 1) What components are recyclable, 2) Availability of recycling programs (must be available to substantial majority of consumers), 3) Any limitations'
        },
        {
          id: 'GW-004',
          category: 'Environmental Claims',
          title: 'Biodegradable Claims',
          description: 'Biodegradable claims must specify timeframe and conditions',
          severity: 'high',
          mustInclude: ['timeframe', 'conditions'],
          aiInstruction: 'Biodegradable claims must specify: 1) Timeframe for decomposition, 2) Conditions required (e.g., commercial composting), 3) What portion of product is biodegradable'
        },
        {
          id: 'GW-005',
          category: 'Disclosure',
          title: 'Renewable Energy Claims',
          description: 'Renewable energy claims must disclose source, percentage, and verification',
          severity: 'high',
          aiInstruction: 'Verify renewable energy claims include: 1) Specific energy source (solar, wind, etc.), 2) Percentage of renewable energy used, 3) Third-party verification or certification'
        },
        {
          id: 'GW-006',
          category: 'Greenwashing',
          title: 'Made with Recycled Content',
          description: 'Recycled content claims must specify percentage and type',
          severity: 'medium',
          aiInstruction: 'Check recycled content claims specify: 1) Percentage of recycled content, 2) Pre-consumer vs post-consumer content, 3) What parts contain recycled material'
        },
        {
          id: 'GW-007',
          category: 'Environmental Claims',
          title: 'Non-Toxic and Safe Claims',
          description: 'Non-toxic or safe claims must be specific and substantiated',
          severity: 'critical',
          aiInstruction: 'Flag unqualified "non-toxic" or "safe" claims. Must specify: 1) What chemicals are absent, 2) Compared to what, 3) Third-party testing or certification'
        },
        {
          id: 'GW-008',
          category: 'Substantiation',
          title: 'Compostable Claims',
          description: 'Compostable claims must specify facilities and timeframe',
          severity: 'high',
          aiInstruction: 'Verify compostable claims include: 1) Whether home or commercial composting, 2) Availability of composting facilities, 3) Timeframe for composting, 4) Certification (e.g., BPI)'
        },
        {
          id: 'GW-009',
          category: 'Disclosure',
          title: 'Ozone-Safe and Ozone-Friendly',
          description: 'Ozone claims must be accurate and not misleading',
          severity: 'medium',
          aiInstruction: 'Check ozone-safe claims are accurate. Note: All products must comply with CFC ban, so claiming "ozone-safe" may be deceptive if it implies special benefit'
        },
        {
          id: 'GW-010',
          category: 'Environmental Claims',
          title: 'Energy Efficiency Claims',
          description: 'Energy efficiency claims must be specific and comparative',
          severity: 'medium',
          aiInstruction: 'Verify energy efficiency claims specify: 1) Comparison baseline (e.g., "vs previous model", "vs industry average"), 2) Specific percentage or metrics, 3) Independent testing or Energy Star certification'
        }
      ],
      checkpoints: [
        {
          id: 'CP-001',
          name: 'Claim Substantiation Review',
          description: 'Verify all environmental claims are substantiated with evidence',
          criteria: [
            'All claims backed by competent and reliable scientific evidence',
            'Third-party certifications are current and valid',
            'Test results are from accredited laboratories'
          ],
          automatable: false,
          requiredForApproval: true
        },
        {
          id: 'CP-002',
          name: 'Disclosure Adequacy',
          description: 'Ensure all necessary disclosures are clear and prominent',
          criteria: [
            'Material limitations are clearly disclosed',
            'Qualifications are in close proximity to claims',
            'Font size and placement make disclosures noticeable'
          ],
          automatable: false,
          requiredForApproval: true
        },
        {
          id: 'CP-003',
          name: 'Comparative Claims Accuracy',
          description: 'Verify comparative environmental claims have clear baseline',
          criteria: [
            'Comparison baseline is clearly stated',
            'Comparison is meaningful and not misleading',
            'Data is current and relevant'
          ],
          automatable: false,
          requiredForApproval: true
        }
      ],
      reviewCriteria: {
        autoApproveThreshold: 1.5,
        requiresHumanReview: ['critical-severity', 'legal-citation-needed', 'ambiguous-claim']
      }
    });

    console.log('✅ Playbook created: FTC Green Guides V1');

    // Create sample documents with mock analysis
    console.log('📄 Creating sample documents...');

    const document1 = await DocumentModel.create({
      name: 'Honda.docx',
      originalFilename: 'Honda.docx',
      filePath: '/uploads/documents/honda.docx',
      fileSize: 245678,
      fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      pageCount: 3,
      extractedText: `Honda Environmental Marketing Campaign 2024

Our new Honda CR-V is the most eco-friendly SUV on the market. With our revolutionary green technology, we're committed to sustainability and protecting the environment.

Key Features:
- 100% eco-friendly materials
- Carbon neutral production
- Made with recycled plastics
- Sustainable manufacturing process
- Green energy powered

This vehicle represents our commitment to a sustainable future. Our eco-friendly approach ensures minimal environmental impact.`,
      playbook: playbookV1._id,
      status: 'under-review',
      uploadedBy: demoUser._id,
      uploadedAt: new Date('2024-01-15'),
      lastModified: new Date('2024-01-15'),
      deleted: false,
      analysis: {
        performedAt: new Date('2024-01-15'),
        overallRiskScore: 8.5,
        riskRationale: 'This document contains multiple critical greenwashing issues including unqualified environmental claims, lack of substantiation, and prohibited general environmental benefit statements.',
        issues: [
          {
            id: uuidv4(),
            category: 'greenwashing',
            severity: 'high',
            description: 'Unqualified claim "100% eco-friendly materials" without substantiation',
            pageReferences: [1],
            affectedClauses: ['100% eco-friendly materials'],
            recommendation: 'Remove unqualified "eco-friendly" claim or provide specific details about which materials and what makes them environmentally preferable',
            textSnippet: '100% eco-friendly materials'
          },
          {
            id: uuidv4(),
            category: 'environmental-claims',
            severity: 'high',
            description: 'Carbon neutral claim without disclosure of offset methodology',
            pageReferences: [1],
            affectedClauses: ['Carbon neutral production'],
            recommendation: 'Add disclosure explaining how carbon neutrality is achieved, include third-party verification, and specify scope (Scope 1, 2, 3 emissions)',
            textSnippet: 'Carbon neutral production'
          },
          {
            id: uuidv4(),
            category: 'substantiation',
            severity: 'high',
            description: 'Recycled plastic claim lacks specificity',
            pageReferences: [1],
            affectedClauses: ['Made with recycled plastics'],
            recommendation: 'Specify percentage of recycled content, whether pre-consumer or post-consumer, and which components contain recycled materials',
            textSnippet: 'Made with recycled plastics'
          },
          {
            id: uuidv4(),
            category: 'greenwashing',
            severity: 'high',
            description: 'Vague "most eco-friendly SUV" claim without basis',
            pageReferences: [1],
            affectedClauses: ['most eco-friendly SUV on the market'],
            recommendation: 'Remove superlative claim or provide specific comparative data with clear baseline and methodology',
            textSnippet: 'most eco-friendly SUV on the market'
          }
        ],
        caseLaw: [
          {
            caseName: 'FTC v. Kohl\'s, Inc.',
            citation: 'FTC File No. 102-3093 (2013)',
            relevance: 'Relevant to bamboo textile environmental claims and substantiation requirements',
            impact: 'Demonstrates FTC enforcement against unsubstantiated environmental claims about materials'
          }
        ],
        suggestedEdits: [
          {
            id: uuidv4(),
            pageNumber: 1,
            originalText: 'Our new Honda CR-V is the most eco-friendly SUV on the market.',
            suggestedText: 'Our new Honda CR-V achieves 35 MPG combined, representing a 15% improvement in fuel efficiency compared to the previous model year.',
            rationale: 'Replace vague superlative claim with specific, measurable data',
            priority: 'critical'
          },
          {
            id: uuidv4(),
            pageNumber: 1,
            originalText: '100% eco-friendly materials',
            suggestedText: 'Interior trim made with 30% post-consumer recycled plastics',
            rationale: 'Provide specific, substantiated claim instead of vague "eco-friendly"',
            priority: 'critical'
          }
        ],
        keyFindings: [
          'Document contains multiple FTC Green Guides violations',
          'Unsubstantiated broad environmental claims throughout',
          'Missing required disclosures for carbon neutral claim',
          'High risk of FTC enforcement action'
        ],
        executiveSummary: 'This marketing document presents significant compliance risks with an overall risk score of 8.5/10. The document contains multiple violations of FTC Green Guides, including unqualified general environmental benefit claims ("eco-friendly", "green", "sustainable") that lack substantiation. The carbon neutral claim lacks required disclosure about methodology and verification. Recycled content claims need specific percentages and clarification of pre- vs post-consumer content. Immediate revisions recommended before publication to avoid potential FTC enforcement action.'
      },
      comments: [],
      riskFeedback: [],
      metadata: {
        tags: ['automotive', 'marketing', 'environmental'],
        category: 'marketing',
        confidentialityLevel: 'internal'
      }
    });

    const document2 = await DocumentModel.create({
      name: 'Clean Energy Fuels.docx',
      originalFilename: 'Clean Energy Fuels.docx',
      filePath: '/uploads/documents/clean-energy-fuels.docx',
      fileSize: 189432,
      fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      pageCount: 2,
      extractedText: `Clean Energy Fuels Corp - Renewable Natural Gas Marketing

Clean Energy Fuels provides Redeem™ renewable natural gas (RNG) derived from organic waste sources.

Our RNG is verified through the California Air Resources Board (CARB) Low Carbon Fuel Standard program and achieves an average carbon intensity score of -200 gCO2e/MJ, representing a significant reduction compared to conventional diesel fuel (100 gCO2e/MJ).

Sources of RNG:
- Dairy farm biogas (40%)
- Landfill gas (35%)
- Wastewater treatment facility gas (25%)

All sources are verified by third-party auditors under the CARB LCFS program. Renewable attributes are tracked through the CARB LCFS credit system.`,
      playbook: playbookV1._id,
      status: 'approved',
      uploadedBy: demoUser._id,
      uploadedAt: new Date('2024-01-10'),
      lastModified: new Date('2024-01-12'),
      deleted: false,
      analysis: {
        performedAt: new Date('2024-01-12'),
        overallRiskScore: 2.0,
        riskRationale: 'This document demonstrates strong compliance with FTC Green Guides through specific claims, third-party verification, and clear disclosure of methodology.',
        issues: [
          {
            id: uuidv4(),
            category: 'disclosure',
            severity: 'low',
            description: 'Consider adding disclosure about RNG availability',
            pageReferences: [2],
            affectedClauses: ['Our RNG is available'],
            recommendation: 'Consider adding geographic availability information to ensure consumers understand where RNG fuel is accessible',
            textSnippet: 'Clean Energy Fuels provides Redeem™ renewable natural gas'
          }
        ],
        caseLaw: [
          {
            caseName: 'California Air Resources Board LCFS Regulations',
            citation: '17 CCR § 95480 et seq.',
            relevance: 'Governing framework for RNG carbon intensity verification',
            impact: 'Provides regulatory basis for carbon intensity claims'
          }
        ],
        suggestedEdits: [
          {
            id: uuidv4(),
            pageNumber: 2,
            originalText: 'Our RNG is verified through the California Air Resources Board',
            suggestedText: 'Our RNG is verified through the California Air Resources Board (CARB) Low Carbon Fuel Standard program. RNG is currently available at over 500 fueling stations across North America.',
            rationale: 'Add availability disclosure to ensure transparency',
            priority: 'optional'
          }
        ],
        keyFindings: [
          'Strong substantiation with third-party verification',
          'Specific carbon intensity data with clear comparison',
          'Transparent disclosure of RNG sources with percentages',
          'Low compliance risk'
        ],
        executiveSummary: 'This document demonstrates excellent compliance with FTC Green Guides standards with a low risk score of 2.0/10. Environmental claims are specific, substantiated, and verified by third-party organizations (CARB LCFS). The document provides clear disclosure of RNG sources with specific percentages and includes comparative carbon intensity data with a proper baseline. Only minor enhancement suggested regarding geographic availability disclosure. This document can proceed to publication with minimal revision.'
      },
      comments: [
        {
          userId: adminUser._id.toString(),
          userEmail: adminUser.email,
          text: 'Excellent substantiation and compliance. Minor suggestion: add availability disclosure.',
          createdAt: new Date('2024-01-12'),
          resolved: true
        }
      ],
      riskFeedback: [],
      metadata: {
        tags: ['energy', 'RNG', 'compliance'],
        category: 'marketing',
        confidentialityLevel: 'public'
      }
    });

    const document3 = await DocumentModel.create({
      name: 'Amazon 2.pptx',
      originalFilename: 'Amazon 2.pptx',
      filePath: '/uploads/documents/amazon-2.pptx',
      fileSize: 512000,
      fileType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      pageCount: 12,
      extractedText: 'Amazon Sustainability Presentation - PowerPoint slides require visual review',
      playbook: playbookV1._id,
      status: 'pending-upload',
      uploadedBy: adminUser._id,
      uploadedAt: new Date('2024-01-20'),
      lastModified: new Date('2024-01-20'),
      deleted: false,
      metadata: {
        tags: ['amazon', 'sustainability', 'presentation'],
        category: 'corporate',
        confidentialityLevel: 'internal'
      }
    });

    console.log('✅ Sample documents created:');
    console.log('   - Honda.docx (Risk Score: 8.5/10)');
    console.log('   - Clean Energy Fuels.docx (Risk Score: 2.0/10)');
    console.log('   - Amazon 2.pptx (Pending Analysis)');

    console.log('\n✨ Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Users:      ${await User.countDocuments()}`);
    console.log(`   Playbooks:  ${await Playbook.countDocuments()}`);
    console.log(`   Documents:  ${await DocumentModel.countDocuments()}`);
    console.log(`   Videos:     ${await Video.countDocuments()}`);

    console.log('\n🔐 Login Credentials:');
    console.log('   Admin: admin@eudia.com / Admin123!');
    console.log('   Demo:  demo@eudia.com / Demo123!');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    await disconnectDatabase();
  }
}

// Run seed
seed()
  .then(() => {
    console.log('\n✅ Seed completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  });
