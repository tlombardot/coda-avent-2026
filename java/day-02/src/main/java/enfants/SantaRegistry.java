package enfants;

public final class SantaRegistry {
    public static boolean isWellBehaved(String childBehavior) {
        if (childBehavior == null || childBehavior.isEmpty())
            return false;

        int goodBehaviorCount = 0;
        int badBehaviorCount = 0;

        for (int i = 0; i < childBehavior.length(); i++) {
            char behaviorChar = childBehavior.charAt(i);
            if (behaviorChar == '+') goodBehaviorCount++;
            else if (behaviorChar == '-') badBehaviorCount++;
            else return false;
        }

        return goodBehaviorCount > badBehaviorCount;
    }
}