import { CheckCircle, Clock, AlertTriangle, Circle } from 'lucide-react';

const STAGES = ['Production Planning', 'Production', 'Packing', 'Dispatch'];
const LABELS = ['Planning', 'Production', 'Packing', 'Dispatch'];
const DEPT_COLORS = {
    'Production Planning': 'var(--primary)',
    'Production': 'var(--purple)',
    'Packing': 'var(--warning)',
    'Dispatch': 'var(--teal)',
};

function getClass(stage, currentStatus, sp) {
    const idx = STAGES.indexOf(stage);
    const curIdx = STAGES.indexOf(currentStatus);
    if (currentStatus === 'Completed') return 'done';
    if (sp?.predicted_delay) return 'delay';
    if (sp?.status === 'approved' || sp?.completion >= 100) return 'done';
    if (idx < curIdx) return 'done';
    if (idx === curIdx) return 'active';
    return 'skip';
}

export default function OrderPipeline({ order, compact = false }) {
    const prog = order.progress || {};
    const current = order.status;

    return (
        <div className="pipeline">
            {STAGES.map((stage, i) => {
                const sp = prog[stage] || {};
                const cls = getClass(stage, current, sp);
                const pct = cls === 'done' ? 100 : (sp.completion || 0);
                const isLast = i === STAGES.length - 1;
                const color = DEPT_COLORS[stage];

                return (
                    <div className="p-step" key={stage}>
                        {!isLast && (
                            <div className={`p-line ${cls === 'done' ? 'done' : cls === 'delay' ? 'delay' : ''}`} />
                        )}
                        <div className={`p-dot ${cls}`} style={cls === 'active' ? { borderColor: color, color } : {}}>
                            {cls === 'done' && <CheckCircle size={12} />}
                            {cls === 'delay' && <AlertTriangle size={12} />}
                            {cls === 'active' && <Clock size={12} />}
                            {cls === 'skip' && <Circle size={10} />}
                        </div>
                        {!compact && (
                            <>
                                <div className="p-name" style={{
                                    color: cls === 'skip' ? 'var(--muted)'
                                        : cls === 'delay' ? 'var(--danger)'
                                            : cls === 'done' ? 'var(--success)'
                                                : color
                                }}>
                                    {LABELS[i]}
                                </div>
                                <div className="p-pct">{pct}%</div>
                            </>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
