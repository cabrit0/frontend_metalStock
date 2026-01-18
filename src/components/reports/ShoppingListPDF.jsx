import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font } from '@react-pdf/renderer';

// Register standard fonts
Font.register({
    family: 'Helvetica',
    fonts: [
        { src: 'https://fonts.gstatic.com/s/helveticaneue/v70/1Ptsg8zYS_SKggPNyCg4QIFqPbE.ttf' }, // Simplified standard path
        { src: 'https://fonts.gstatic.com/s/helveticaneue/v70/1Ptsg8zYS_SKggPNyCg4QIFqPbE.ttf', fontWeight: 'bold' } // Mocking bold
    ]
});

// Create styles
const styles = StyleSheet.create({
    page: {
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        padding: 30,
        fontFamily: 'Helvetica'
    },
    header: {
        marginBottom: 20,
        borderBottomWidth: 2,
        borderBottomColor: '#2563EB', // Blue-600
        paddingBottom: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1E293B', // Slate-800
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 10,
        color: '#64748B', // Slate-500
    },
    section: {
        margin: 10,
        padding: 10,
        flexGrow: 1
    },
    supplierGroup: {
        marginBottom: 15,
        backgroundColor: '#F8FAFC',
        padding: 10,
        borderRadius: 4,
    },
    supplierTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#334155',
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
        paddingBottom: 4
    },
    tableHeader: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#000',
        paddingBottom: 2,
        marginBottom: 4,
    },
    row: {
        flexDirection: 'row',
        paddingVertical: 4,
        borderBottomWidth: 0.5,
        borderBottomColor: '#E2E8F0'
    },
    colCode: { width: '25%', fontSize: 10 },
    colDesc: { width: '45%', fontSize: 10 },
    colStock: { width: '15%', fontSize: 10, textAlign: 'right' },
    colStatus: { width: '15%', fontSize: 10, textAlign: 'right', fontWeight: 'bold' },

    footer: {
        position: 'absolute',
        bottom: 30,
        left: 30,
        right: 30,
        textAlign: 'center',
        color: '#94A3B8',
        fontSize: 8,
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0',
        paddingTop: 10
    },
    statusCritical: { color: '#DC2626' }, // Red
    statusWarning: { color: '#D97706' },  // Amber
});

// Component
const ShoppingListPDF = ({ data }) => (
    <Document>
        <Page size="A4" style={styles.page}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Relatório de Compras</Text>
                <Text style={styles.subtitle}>Gerado em: {new Date().toLocaleString('pt-PT')}</Text>
                <Text style={styles.subtitle}>MetalStock PRO - Factory OS</Text>
            </View>

            {/* Content */}
            <View>
                {Object.keys(data).length === 0 ? (
                    <Text style={{ fontSize: 12, textAlign: 'center', marginTop: 50 }}>
                        Não existem artigos com stock crítico.
                    </Text>
                ) : (
                    Object.keys(data).map((supplier) => (
                        <View key={supplier} style={styles.supplierGroup}>
                            <Text style={styles.supplierTitle}>{supplier}</Text>

                            {/* Table Header */}
                            <View style={styles.tableHeader}>
                                <Text style={[styles.colCode, { fontWeight: 'bold' }]}>Referência</Text>
                                <Text style={[styles.colDesc, { fontWeight: 'bold' }]}>Descrição</Text>
                                <Text style={[styles.colStock, { fontWeight: 'bold' }]}>Stock</Text>
                                <Text style={[styles.colStatus, { fontWeight: 'bold' }]}>Estado</Text>
                            </View>

                            {/* Rows */}
                            {data[supplier].map((item, idx) => (
                                <View key={idx} style={styles.row}>
                                    <Text style={styles.colCode}>{item.code}</Text>
                                    <Text style={styles.colDesc}>{item.description}</Text>
                                    <Text style={styles.colStock}>
                                        {item.currentStock} {item.stockConfig?.unit || 'kg'}
                                    </Text>
                                    <Text style={[styles.colStatus, item.status === 'CRITICAL' ? styles.statusCritical : styles.statusWarning]}>
                                        {item.status === 'CRITICAL' ? 'CRÍTICO' : 'ENCOMENDAR'}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    ))
                )}
            </View>

            {/* Footer */}
            <Text style={styles.footer} render={({ pageNumber, totalPages }) => (
                `Página ${pageNumber} de ${totalPages}`
            )} fixed />
        </Page>
    </Document>
);

export default ShoppingListPDF;
