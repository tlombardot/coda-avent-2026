package sockmatch;

import java.util.ArrayList;
import java.util.List;

public final class SockMatcher {
    private static final int PATTERN_WEIGHT = 25;
    private static final int COLOR_WEIGHT = 20;
    private static final int MATERIAL_WEIGHT = 20;
    private static final int SIZE_WEIGHT = 20;
    private static final int SIZE_PENALTY_PER_POINT = 4;
    private static final int WARMTH_WEIGHT = 15;
    private static final int WARMTH_PENALTY_PER_POINT = 3;
    private static final int PERFECT_MATCH_SCORE = 100;
    private static final int MATCH_BONUS = 5;
    private static final ArrayList<Scorer> SCORERS = new ArrayList<>(List.of(
        new Scorer((Sock sock1, Sock sock2) -> 
            sock1.hasSamePattern(sock2) ? PATTERN_WEIGHT : 0)
        , new Scorer((Sock sock1, Sock sock2) -> 
            sock1.hasSameColor(sock2) ? COLOR_WEIGHT : 0)
        , new Scorer((Sock sock1, Sock sock2) -> 
            sock1.hasSameMaterial(sock2) ? MATERIAL_WEIGHT : 0)
        , new Scorer((Sock sock1, Sock sock2) -> 
            Math.max(0, SIZE_WEIGHT - Math.abs(sock1.size() - sock2.size()) * SIZE_PENALTY_PER_POINT))
        , new Scorer((Sock sock1, Sock sock2) -> 
            Math.max(0, WARMTH_WEIGHT - Math.abs(sock1.warmth() - sock2.warmth()) * WARMTH_PENALTY_PER_POINT))
        , new Scorer((Sock sock1, Sock sock2) -> 
            sock1.seemsIdentical(sock2) ? MATCH_BONUS : 0)
    ));

    private static int computeCompatibilityScore(Sock sock1, Sock sock2) {
        return SCORERS
                .stream()
                .mapToInt(s -> s.scorer().apply(sock1, sock2))
                .sum();
    }


    public static boolean isPair(Sock a, Sock b) {
        return computeCompatibilityScore(a, b) >= PERFECT_MATCH_SCORE;
    }
}
