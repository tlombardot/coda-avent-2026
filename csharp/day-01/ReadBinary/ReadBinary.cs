namespace ReadBinary;

using System;
using System.IO;

public class ReadBinary
{
    private readonly string filePath;
    public ReadBinary(string filePath)
    {
        this.filePath = filePath;
    }
    public string read()
    {
        try
        {
            string content = File.ReadAllText(filePath);
            return content;
        }
        catch (Exception ex)
        {
            Console.WriteLine(ex.Message);
        }
        return "";
    }

    public string convertBinaryToString()
    {
        string content = read();
        string[] byteStrings = content.Split(' ');
        char[] chars = new char[byteStrings.Length];
        for (int i = 0; i < byteStrings.Length; i++)
        {
            chars[i] = (char)Convert.ToInt32(byteStrings[i], 2);
        }
        return new string(chars);

    }

    public static void Main(string[] args)
    {
        ReadBinary readBinary = new ReadBinary(args[0]);
        string result = readBinary.convertBinaryToString();
        Console.WriteLine(result);
    }
}
