import React from 'react';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
    color: '#000000',
    fontSize: 10,
    lineHeight: 1.15,
  },
  header: {
    marginBottom: 20,
    paddingBottom: 15,
    borderBottom: '1 solid #000000',
  },
  name: {
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 6,
    color: '#000000',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  contact: {
    fontSize: 9,
    marginBottom: 2,
    color: '#000000',
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 2,
  },
  contactItem: {
    fontSize: 9,
    marginRight: 12,
    color: '#000000',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 700,
    marginBottom: 8,
    color: '#000000',
    textTransform: 'uppercase',
    borderBottom: '1 solid #000000',
    paddingBottom: 3,
    letterSpacing: 0.5,
  },
  item: {
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  itemTitle: {
    fontSize: 10,
    fontWeight: 700,
    color: '#000000',
    flex: 1,
  },
  itemSubtitle: {
    fontSize: 9,
    fontWeight: 500,
    color: '#000000',
    fontStyle: 'italic',
  },
  itemLocation: {
    fontSize: 9,
    color: '#000000',
    fontStyle: 'italic',
  },
  itemDuration: {
    fontSize: 8,
    color: '#000000',
    fontStyle: 'italic',
    minWidth: 80,
    textAlign: 'right',
  },
  description: {
    fontSize: 8,
    marginBottom: 3,
    lineHeight: 1.2,
    color: '#000000',
  },
  skills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 5,
  },
  skill: {
    fontSize: 8,
    color: '#000000',
    marginRight: 8,
    marginBottom: 3,
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 2,
    alignItems: 'flex-start',
  },
  bulletText: {
    fontSize: 8,
    marginLeft: 5,
    flex: 1,
    color: '#000000',
    lineHeight: 1.2,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  projectName: {
    fontSize: 10,
    fontWeight: 700,
    color: '#000000',
    flex: 1,
  },
  projectTech: {
    fontSize: 8,
    color: '#000000',
    fontStyle: 'italic',
  },
});

const ResumePDF = ({ resume }) => {
  // Ensure resume data exists and has required structure
  if (!resume) {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          <Text style={styles.name}>No Resume Data Available</Text>
        </Page>
      </Document>
    );
  }

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{resume.personalInfo?.name || 'YOUR NAME'}</Text>
          <View style={styles.contactRow}>
            {resume.personalInfo?.email && (
              <Text style={styles.contactItem}>{resume.personalInfo.email}</Text>
            )}
            {resume.personalInfo?.phone && (
              <Text style={styles.contactItem}>• {resume.personalInfo.phone}</Text>
            )}
            {resume.personalInfo?.location && (
              <Text style={styles.contactItem}>• {resume.personalInfo.location}</Text>
            )}
          </View>
          <View style={styles.contactRow}>
            {resume.personalInfo?.linkedin && (
              <Text style={styles.contactItem}>LinkedIn: {resume.personalInfo.linkedin}</Text>
            )}
            {resume.personalInfo?.github && (
              <Text style={styles.contactItem}>GitHub: {resume.personalInfo.github}</Text>
            )}
          </View>
        </View>

        {/* Education */}
        {resume.education && resume.education.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {resume.education.map((edu, index) => (
              <View key={index} style={styles.item}>
                <View style={styles.itemHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{edu?.degree || 'Degree'}</Text>
                    <Text style={styles.itemSubtitle}>{edu?.school || 'School/University'}</Text>
                    {edu?.field && (
                      <Text style={styles.itemLocation}>{edu.field}</Text>
                    )}
                  </View>
                  <View>
                    <Text style={styles.itemDuration}>
                      {edu?.startDate && `${edu.startDate}`}
                      {edu?.startDate && edu?.endDate && ' - '}
                      {edu?.endDate && `${edu.endDate}`}
                    </Text>
                    {edu?.gpa && (
                      <Text style={styles.description}>GPA: {edu.gpa}</Text>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Experience */}
        {resume.experience && resume.experience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Experience</Text>
            {resume.experience.map((exp, index) => (
              <View key={index} style={styles.item}>
                <View style={styles.itemHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{exp?.position || 'Position'}</Text>
                    <Text style={styles.itemSubtitle}>{exp?.company || 'Company'}</Text>
                    {exp?.location && (
                      <Text style={styles.itemLocation}>{exp.location}</Text>
                    )}
                  </View>
                  <Text style={styles.itemDuration}>
                    {exp?.startDate && `${exp.startDate}`}
                    {exp?.startDate && exp?.endDate && ' - '}
                    {exp?.endDate && `${exp.endDate}`}
                  </Text>
                </View>
                {exp?.description && (
                  <View>
                    {exp.description.split('\n').filter(point => point.trim()).map((point, i) => (
                      <View key={i} style={styles.bulletPoint}>
                        <Text style={styles.bulletText}>• {point.trim()}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Projects */}
        {resume.projects && resume.projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {resume.projects.map((project, index) => (
              <View key={index} style={styles.item}>
                <View style={styles.projectHeader}>
                  <Text style={styles.projectName}>{project?.name || 'Project Name'}</Text>
                  {project?.technologies && (
                    <Text style={styles.projectTech}>{project.technologies}</Text>
                  )}
                </View>
                {project?.link && (
                  <Text style={styles.description}>Link: {project.link}</Text>
                )}
                {project?.description && (
                  <View>
                    {project.description.split('\n').filter(point => point.trim()).map((point, i) => (
                      <View key={i} style={styles.bulletPoint}>
                        <Text style={styles.bulletText}>• {point.trim()}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Skills */}
        {resume.skills && resume.skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.skills}>
              {resume.skills.filter(skill => skill && skill.trim()).map((skill, index) => (
                <Text key={index} style={styles.skill}>
                  {skill.trim()}{index < resume.skills.filter(s => s && s.trim()).length - 1 ? ',' : ''}
                </Text>
              ))}
            </View>
          </View>
        )}
      </Page>
    </Document>
  );
};

export default ResumePDF;
