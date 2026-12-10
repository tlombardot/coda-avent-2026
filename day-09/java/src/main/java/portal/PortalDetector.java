package portal;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class PortalDetector {


    public static final String DANGER = "DANGER";
    public static final String DORMANT = "DORMANT";
    public static final String OUVERTURE = "OUVERTURE";
    public static final String REVEIL = "REVEIL";
    public static final String STABLE = "STABLE";
    
    public String detect(int t1, int t2, int t3) {
        if (t1 == t2 && t2 == t3) {
            return t1 <= 0 ? DORMANT : STABLE;
        }
        
        if (t1 < t2 && t2 < t3) {
            int delta = t3 - t1;
            return delta <= 10 ? REVEIL : OUVERTURE;
        }

        if (t1 > 0 && t3 <= t1 - 6) {
            return DANGER;
        }
        
        return STABLE;
    }
    
    public Map<String, Integer> analyze(List<String> lines) {
        Map<String, Integer> warningMap = new TreeMap<>();
        warningMap.put(DANGER, 0);
        warningMap.put(DORMANT, 0);
        warningMap.put(OUVERTURE, 0);
        warningMap.put(REVEIL, 0);
        warningMap.put(STABLE, 0);
        
        for (String line : lines) {
            String lineClean = line.trim();
            if (lineClean.isEmpty()) {
                continue;
            }

            String[] numberTemp = lineClean.split("\\s+");
            int t1 = Integer.parseInt(numberTemp[0]);
            int t2 = Integer.parseInt(numberTemp[1]);
            int t3 = Integer.parseInt(numberTemp[2]);

            String state = detect(t1, t2, t3);
            warningMap.put(state, warningMap.get(state) + 1);
        }
        
        return warningMap;
    }
    
    public Map<String, Integer> analyzeFile(Path filePath) throws IOException {
        return analyze(Files.readAllLines(filePath));
    }

    public String format(Map<String, Integer> counts) {
        StringBuilder result = new StringBuilder();
        for (Map.Entry<String, Integer> listEntry : counts.entrySet()) {
            result.append(listEntry.getKey()).append(": ").append(listEntry.getValue()).append("\n");
        }
        return result.toString().trim();
    }

    public static void main(String[] args) throws IOException {
        PortalDetector detector = new PortalDetector();
        Path file = Path.of("measures");
        if (!Files.exists(file)) {
            file = Path.of("day-09/java/measures");
        }
        Map<String, Integer> counts = detector.analyzeFile(file);
        String output = detector.format(counts);
        System.out.println(output);
    }
}
