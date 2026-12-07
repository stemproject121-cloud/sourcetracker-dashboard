# SourceTracker Pollution Intelligence

This folder is reserved for the heatmap and pattern-recognition add-on.

**Integration is not enabled yet.** The current dashboard's MQTT `receive()` function is scoped inside its script and is not exposed as `window.receive`, while the first add-on draft expects `window.receive`. Do not load the draft script until that interface is corrected and the Supabase table/column assumptions are verified.

The intended feature is a sensor-specific relative anomaly heatmap plus rule-based source hypotheses. MQ readings are raw prototype responses, not calibrated concentrations, and source hypotheses are inspection leads rather than proof.
